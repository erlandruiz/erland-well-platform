import { Types } from "mongoose";

import { AppError } from "../../errors/AppError.js";

import { INVITATION_STATUSES } from "./invitation.constants.js";

import Invitation from "./invitation.model.js";

/*
 * Convierte una invitación revocada
 * en información pública.
 *
 * Converts a revoked invitation
 * into public information.
 */
function createRevokedInvitation(invitation) {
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
 * Revoca una invitación pendiente
 * perteneciente a la empresa del owner.
 *
 * Revokes a pending invitation
 * belonging to the owner's company.
 */
export async function revokeInvitation({
  invitationId,
  companyId,
  now = new Date(),
}) {
  /*
   * El esquema HTTP validará primero,
   * pero el servicio protege también
   * su propio contrato.
   *
   * The HTTP schema validates first,
   * but the service also protects
   * its own contract.
   */
  if (!invitationId || !Types.ObjectId.isValid(invitationId)) {
    throw new AppError({
      message: "A valid invitation id is required.",

      statusCode: 400,

      code: "INVALID_INVITATION_ID",
    });
  }

  /*
   * companyId procede exclusivamente
   * del Access Token del owner.
   *
   * companyId comes exclusively
   * from the owner's Access Token.
   */
  if (!companyId || !Types.ObjectId.isValid(companyId)) {
    throw new AppError({
      message: "A company membership is required to revoke invitations.",

      statusCode: 403,

      code: "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * Revoca atómicamente una invitación
   * pendiente que todavía esté vigente.
   *
   * Atomically revokes a pending
   * invitation that is still active.
   *
   * La condición companyId impide que
   * un owner afecte otra empresa.
   *
   * The companyId condition prevents
   * an owner from affecting another company.
   */
  const revokedInvitation = await Invitation.findOneAndUpdate(
    {
      _id: invitationId,

      companyId,

      status: INVITATION_STATUSES.PENDING,

      expiresAt: {
        $gt: now,
      },
    },
    {
      $set: {
        status: INVITATION_STATUSES.REVOKED,

        revokedAt: now,
      },
    },
    {
      returnDocument: "after",

      runValidators: true,
    },
  ).exec();

  if (revokedInvitation) {
    return createRevokedInvitation(revokedInvitation);
  }

  /*
   * Si continuaba pendiente pero ya venció,
   * cambia su estado atómicamente a expired.
   *
   * If it was still pending but already
   * expired, atomically changes it to expired.
   */
  const expiredInvitation = await Invitation.findOneAndUpdate(
    {
      _id: invitationId,

      companyId,

      status: INVITATION_STATUSES.PENDING,

      expiresAt: {
        $lte: now,
      },
    },
    {
      $set: {
        status: INVITATION_STATUSES.EXPIRED,
      },
    },
    {
      returnDocument:
    "after",

      runValidators: true,
    },
  ).exec();

  if (expiredInvitation) {
    throw createExpiredInvitationError();
  }

  /*
   * Consulta el estado actual para devolver
   * un error específico y estable.
   *
   * Retrieves the current state to return
   * a specific and stable error.
   */
  const invitation = await Invitation.findOne({
    _id: invitationId,

    companyId,
  }).exec();

  /*
   * También devuelve 404 cuando la invitación
   * pertenece a otra empresa, evitando revelar
   * información entre compañías.
   *
   * Also returns 404 when the invitation belongs
   * to another company, preventing information
   * disclosure between companies.
   */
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
      message: "This invitation has already been revoked.",

      statusCode: 409,

      code: "INVITATION_ALREADY_REVOKED",
    });
  }

  if (invitation.status === INVITATION_STATUSES.EXPIRED) {
    throw createExpiredInvitationError();
  }

  /*
   * Protección final ante un cambio concurrente
   * inesperado en el estado de la invitación.
   *
   * Final protection against an unexpected
   * concurrent invitation state change.
   */
  throw new AppError({
    message: "This invitation cannot be revoked in its current state.",

    statusCode: 409,

    code: "INVITATION_STATE_CONFLICT",
  });
}

// Qué garantiza este servicio
// Invitación pending y vigente
//         ↓
// status: revoked
// revokedAt: fecha actual

// También protege estos casos:

// ID inexistente o de otra empresa → 404
// Ya aceptada                    → 409
// Ya revocada                    → 409
// Vencida                        → 410
