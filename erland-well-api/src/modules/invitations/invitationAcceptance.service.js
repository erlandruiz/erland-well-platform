import mongoose from "mongoose";

import { AppError } from "../../errors/AppError.js";

import { hashPassword } from "../auth/password.service.js";

import User from "../users/user.model.js";

import { INVITATION_STATUSES } from "./invitation.constants.js";

import Invitation from "./invitation.model.js";

import { createInvitationTokenDigest } from "./invitationToken.service.js";

/*
 * Formato de un token generado
 * con 32 bytes en base64url.
 *
 * Format of a token generated
 * with 32 bytes encoded as base64url.
 */
const INVITATION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/*
 * Comprueba los requisitos básicos
 * de la contraseña.
 *
 * Checks the basic password
 * requirements.
 */
function isValidPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 12 &&
    password.length <= 128 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

/*
 * Crea el error utilizado cuando
 * una invitación está vencida.
 *
 * Creates the error used when
 * an invitation has expired.
 */
function createExpiredInvitationError() {
  return new AppError({
    message: "This invitation has expired.",

    statusCode: 410,

    code: "INVITATION_EXPIRED",
  });
}

/*
 * Convierte el usuario creado
 * en información pública.
 *
 * Converts the created user
 * into public information.
 */
function createPublicUser(user) {
  return {
    id: user._id.toString(),

    name: user.name,

    email: user.email,

    role: user.role,

    companyId: user.companyId ? user.companyId.toString() : null,

    isActive: user.isActive,

    createdAt: user.createdAt,

    updatedAt: user.updatedAt,
  };
}

/*
 * Convierte la invitación aceptada
 * en información pública.
 *
 * Converts the accepted invitation
 * into public information.
 */
function createAcceptedInvitation(invitation) {
  return {
    id: invitation._id.toString(),

    email: invitation.email,

    role: invitation.role,

    companyId: invitation.companyId.toString(),

    status: invitation.status,

    expiresAt: invitation.expiresAt,

    acceptedAt: invitation.acceptedAt,

    acceptedUserId: invitation.acceptedUserId
      ? invitation.acceptedUserId.toString()
      : null,
  };
}

/*
 * Acepta una invitación y crea
 * la cuenta del nuevo usuario.
 *
 * Accepts an invitation and creates
 * the new user account.
 */
export async function acceptInvitation({
  token,
  name,
  password,
  now = new Date(),
}) {
  const normalizedToken = typeof token === "string" ? token.trim() : "";

  const normalizedName = typeof name === "string" ? name.trim() : "";

  /*
   * El servicio protege también su contrato,
   * aunque el esquema HTTP valide primero.
   *
   * The service also protects its contract,
   * even though the HTTP schema validates first.
   */
  if (!INVITATION_TOKEN_PATTERN.test(normalizedToken)) {
    throw new AppError({
      message: "A valid invitation token is required.",

      statusCode: 400,

      code: "INVALID_INVITATION_TOKEN",
    });
  }

  if (
    normalizedName.length < 2 ||
    normalizedName.length > 100 ||
    !isValidPassword(password)
  ) {
    throw new AppError({
      message: "Valid account information is required.",

      statusCode: 400,

      code: "INVALID_INVITATION_ACCEPTANCE_DATA",
    });
  }

  const tokenDigest = createInvitationTokenDigest(normalizedToken);

  /*
   * La contraseña se transforma antes
   * de abrir la transacción.
   *
   * The password is transformed before
   * opening the transaction.
   */
  const passwordHash = await hashPassword(password);

  const session = await mongoose.startSession();

  let acceptanceResult;
  let expirationError = null;

  try {
    await session.withTransaction(async () => {
      const invitation = await Invitation.findOne({
        tokenDigest,
      })
        .session(session)
        .exec();

      if (!invitation) {
        throw new AppError({
          message: "Invitation is invalid or unavailable.",

          statusCode: 404,

          code: "INVITATION_NOT_FOUND",
        });
      }

      if (invitation.status === INVITATION_STATUSES.ACCEPTED) {
        throw new AppError({
          message: "This invitation has already been accepted.",

          statusCode: 409,

          code: "INVITATION_ALREADY_ACCEPTED",
        });
      }

      if (invitation.status === INVITATION_STATUSES.REVOKED) {
        throw new AppError({
          message: "This invitation has been revoked.",

          statusCode: 410,

          code: "INVITATION_REVOKED",
        });
      }

      if (invitation.status === INVITATION_STATUSES.EXPIRED) {
        throw createExpiredInvitationError();
      }

      /*
       * Marca como expired una invitación
       * pendiente cuya fecha ya pasó.
       *
       * Marks as expired a pending invitation
       * whose deadline has already passed.
       */
      if (invitation.expiresAt <= now) {
        invitation.status = INVITATION_STATUSES.EXPIRED;

        await invitation.save({
          session,
        });

        expirationError = createExpiredInvitationError();

        return;
      }

      /*
       * Evita crear nuevamente una cuenta
       * que ya pertenece a la empresa.
       *
       * Prevents creating an account that
       * already belongs to the company.
       */
      const existingUser = await User.findOne({
        email: invitation.email,

        companyId: invitation.companyId,

        isDeleted: false,
      })
        .session(session)
        .exec();

      if (existingUser) {
        throw new AppError({
          message: "A user with this email already belongs to the company.",

          statusCode: 409,

          code: "COMPANY_USER_ALREADY_EXISTS",
        });
      }

      /*
       * role, email y companyId proceden
       * exclusivamente de la invitación.
       *
       * role, email and companyId come
       * exclusively from the invitation.
       */
      const createdUsers = await User.create(
        [
          {
            name: normalizedName,

            email: invitation.email,

            passwordHash,

            role: invitation.role,

            companyId: invitation.companyId,

            isActive: true,
          },
        ],
        {
          session,
        },
      );

      const user = createdUsers[0];

      invitation.status = INVITATION_STATUSES.ACCEPTED;

      invitation.acceptedAt = now;

      invitation.acceptedUserId = user._id;

      await invitation.save({
        session,
      });

      acceptanceResult = {
        user: createPublicUser(user),

        invitation: createAcceptedInvitation(invitation),
      };
    });

    /*
     * La actualización a expired debe confirmarse
     * antes de devolver el error HTTP 410.
     *
     * The expired update must be committed
     * before returning the HTTP 410 error.
     */
    if (expirationError) {
      throw expirationError;
    }

    return acceptanceResult;
  } catch (error) {
    /*
     * Protege contra dos aceptaciones
     * concurrentes del mismo usuario.
     *
     * Protects against two concurrent
     * acceptances for the same user.
     */
    if (error?.code === 11000) {
      throw new AppError({
        message: "A user with this email already exists.",

        statusCode: 409,

        code: "INVITED_USER_ALREADY_EXISTS",
      });
    }

    throw error;
  } finally {
    await session.endSession();
  }

  //   validar token, nombre y contraseña
  //         ↓
  // crear passwordHash
  //         ↓
  // abrir transacción
  //         ↓
  // buscar y validar invitación
  //         ↓
  // crear usuario con email, role y companyId de la invitación
  //         ↓
  // marcar invitación como accepted
  //         ↓
  // confirmar ambas operaciones
}
