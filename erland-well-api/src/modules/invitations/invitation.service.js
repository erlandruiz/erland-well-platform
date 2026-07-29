import { Types } from "mongoose";

import { AppError } from "../../errors/AppError.js";

import User from "../users/user.model.js";

import {
  INVITABLE_USER_ROLES,
  INVITATION_STATUSES,
} from "./invitation.constants.js";

import Invitation from "./invitation.model.js";

import {
  createInvitationTokenPair,
  createInvitationTokenDigest,
} from "./invitationToken.service.js";

/*
 * Una invitación será válida durante
 * setenta y dos horas.
 *
 * An invitation will remain valid
 * for seventy-two hours.
 */
const INVITATION_EXPIRATION_HOURS = 72;

/*
 * Formato esperado para un token
 * de invitación de 32 bytes en base64url.
 *
 * Expected format for a 32-byte
 * base64url invitation token.
 */
const INVITATION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/*
 * Convierte un documento de Mongoose
 * en una invitación pública.
 *
 * Converts a Mongoose document
 * into a public invitation.
 */
function createPublicInvitation(invitation) {
  return {
    id: invitation._id.toString(),

    email: invitation.email,

    role: invitation.role,

    companyId: invitation.companyId.toString(),

    invitedBy: invitation.invitedBy.toString(),

    status: invitation.status,

    expiresAt: invitation.expiresAt,

    acceptedAt: invitation.acceptedAt,

    revokedAt: invitation.revokedAt,

    acceptedUserId: invitation.acceptedUserId
      ? invitation.acceptedUserId.toString()
      : null,

    createdAt: invitation.createdAt,

    updatedAt: invitation.updatedAt,
  };
}

/*
 * Crea la información pública que puede
 * consultar la persona invitada.
 *
 * Creates the public information that
 * the invited person can inspect.
 */
function createInvitationPreview(invitation) {
  return {
    id: invitation._id.toString(),

    email: invitation.email,

    role: invitation.role,

    companyId: invitation.companyId.toString(),

    status: invitation.status,

    expiresAt: invitation.expiresAt,
  };
}

/*
 * Calcula la fecha de vencimiento
 * de una nueva invitación.
 *
 * Calculates the expiration date
 * of a new invitation.
 */
function calculateExpirationDate(currentDate) {
  const expirationMilliseconds = INVITATION_EXPIRATION_HOURS * 60 * 60 * 1000;

  return new Date(currentDate.getTime() + expirationMilliseconds);
}

/*
 * Crea una invitación pendiente
 * para un engineer o viewer.
 *
 * Creates a pending invitation
 * for an engineer or viewer.
 */
export async function createInvitation({
  email,
  role,
  companyId,
  invitedBy,
  now = new Date(),
}) {
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  /*
   * El owner debe pertenecer a una empresa
   * antes de poder invitar usuarios.
   *
   * The owner must belong to a company
   * before inviting users.
   */
  if (!companyId || !Types.ObjectId.isValid(companyId)) {
    throw new AppError({
      message: "A company membership is required to create invitations.",

      statusCode: 403,

      code: "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * invitedBy proviene de la identidad
   * autenticada.
   *
   * invitedBy comes from the authenticated
   * identity.
   */
  if (!invitedBy || !Types.ObjectId.isValid(invitedBy)) {
    throw new AppError({
      message: "A valid authenticated user is required.",

      statusCode: 401,

      code: "AUTHENTICATION_REQUIRED",
    });
  }

  /*
   * El esquema HTTP ya valida estos datos,
   * pero el servicio protege también su contrato.
   *
   * The HTTP schema already validates these values,
   * but the service also protects its contract.
   */
  if (!normalizedEmail) {
    throw new AppError({
      message: "A valid invitation email is required.",

      statusCode: 400,

      code: "INVALID_INVITATION_EMAIL",
    });
  }

  if (!INVITABLE_USER_ROLES.includes(role)) {
    throw new AppError({
      message: "The selected invitation role is not allowed.",

      statusCode: 400,

      code: "INVALID_INVITATION_ROLE",
    });
  }

  /*
   * Evita invitar nuevamente a una persona
   * que ya pertenece a la empresa.
   *
   * Prevents inviting someone who already
   * belongs to the company.
   */
  const existingUser = await User.findOne({
    email: normalizedEmail,

    companyId,

    isDeleted: false,
  }).exec();

  if (existingUser) {
    throw new AppError({
      message: "A user with this email already belongs to the company.",

      statusCode: 409,

      code: "COMPANY_USER_ALREADY_EXISTS",
    });
  }

  /*
   * Busca una invitación pendiente anterior
   * para el mismo correo y empresa.
   *
   * Looks for an earlier pending invitation
   * for the same email and company.
   */
  const pendingInvitation = await Invitation.findOne({
    email: normalizedEmail,

    companyId,

    status: INVITATION_STATUSES.PENDING,
  }).exec();

  if (pendingInvitation) {
    /*
     * Una invitación vencida se conserva
     * como historial y cambia a expired.
     *
     * An expired invitation is preserved
     * as history and changed to expired.
     */
    if (pendingInvitation.expiresAt <= now) {
      pendingInvitation.status = INVITATION_STATUSES.EXPIRED;

      await pendingInvitation.save();
    } else {
      throw new AppError({
        message: "A pending invitation already exists for this email.",

        statusCode: 409,

        code: "INVITATION_ALREADY_PENDING",
      });
    }
  }

  /*
   * El token original será enviado al invitado.
   * MongoDB solamente guardará su digest.
   *
   * The original token will be sent to the invitee.
   * MongoDB will only store its digest.
   */
  const { token, tokenDigest } = createInvitationTokenPair();

  const expiresAt = calculateExpirationDate(now);

  try {
    const invitation = await Invitation.create({
      email: normalizedEmail,

      role,

      companyId,

      invitedBy,

      tokenDigest,

      status: INVITATION_STATUSES.PENDING,

      expiresAt,
    });

    return {
      invitation: createPublicInvitation(invitation),

      token,
    };
  } catch (error) {
    /*
     * Protege también contra dos solicitudes
     * concurrentes para el mismo correo.
     *
     * Also protects against two concurrent
     * requests for the same email.
     */
    if (error?.code === 11000) {
      throw new AppError({
        message: "A pending invitation already exists for this email.",

        statusCode: 409,

        code: "INVITATION_ALREADY_PENDING",
      });
    }

    throw error;
  }

  // Este servicio realizará el siguiente flujo:

  // validar owner y empresa
  //         ↓
  // comprobar usuario existente
  //         ↓
  // comprobar invitación pendiente
  //         ↓
  // marcar como expired si venció
  //         ↓
  // generar token seguro
  //         ↓
  // guardar solamente tokenDigest
  //         ↓
  // devolver invitación pública y token
}

/*
 * Consulta una invitación utilizando
 * el token secreto recibido por el invitado.
 *
 * Inspects an invitation using
 * the secret token received by the invitee.
 */
export async function inspectInvitation({ token, now = new Date() }) {
  const normalizedToken = typeof token === "string" ? token.trim() : "";

  /*
   * El servicio también valida su entrada,
   * aunque el esquema HTTP la revise primero.
   *
   * The service also validates its input,
   * even though the HTTP schema checks it first.
   */
  if (!INVITATION_TOKEN_PATTERN.test(normalizedToken)) {
    throw new AppError({
      message: "A valid invitation token is required.",

      statusCode: 400,

      code: "INVALID_INVITATION_TOKEN",
    });
  }

  /*
   * MongoDB almacena únicamente el digest
   * SHA-256, nunca el token original.
   *
   * MongoDB stores only the SHA-256 digest,
   * never the original token.
   */
  const tokenDigest = createInvitationTokenDigest(normalizedToken);

  const invitation = await Invitation.findOne({
    tokenDigest,
  }).exec();

  if (!invitation) {
    throw new AppError({
      message: "Invitation is invalid or unavailable.",

      statusCode: 404,

      code: "INVITATION_NOT_FOUND",
    });
  }

  /*
   * Una invitación aceptada no puede
   * volver a utilizarse.
   *
   * An accepted invitation cannot
   * be used again.
   */
  if (invitation.status === INVITATION_STATUSES.ACCEPTED) {
    throw new AppError({
      message: "This invitation has already been accepted.",

      statusCode: 409,

      code: "INVITATION_ALREADY_ACCEPTED",
    });
  }

  /*
   * Una invitación revocada dejó
   * de estar disponible.
   *
   * A revoked invitation is no longer
   * available.
   */
  if (invitation.status === INVITATION_STATUSES.REVOKED) {
    throw new AppError({
      message: "This invitation has been revoked.",

      statusCode: 410,

      code: "INVITATION_REVOKED",
    });
  }

  /*
   * Una invitación marcada previamente
   * como vencida tampoco puede utilizarse.
   *
   * An invitation previously marked
   * as expired cannot be used either.
   */
  if (invitation.status === INVITATION_STATUSES.EXPIRED) {
    throw new AppError({
      message: "This invitation has expired.",

      statusCode: 410,

      code: "INVITATION_EXPIRED",
    });
  }

  /*
   * Si todavía figura como pending pero su fecha
   * ya pasó, se actualiza su estado.
   *
   * If it is still marked as pending but its
   * deadline has passed, its status is updated.
   */
  if (invitation.expiresAt <= now) {
    invitation.status = INVITATION_STATUSES.EXPIRED;

    await invitation.save();

    throw new AppError({
      message: "This invitation has expired.",

      statusCode: 410,

      code: "INVITATION_EXPIRED",
    });
  }

  return createInvitationPreview(invitation);

  //   token original
  //      ↓
  // normalizar y validar formato
  //      ↓
  // crear digest SHA-256
  //      ↓
  // buscar invitación en MongoDB
  //      ↓
  // comprobar accepted, revoked o expired
  //      ↓
  // devolver información pública
}
