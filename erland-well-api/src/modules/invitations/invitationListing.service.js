import {
  Types,
} from "mongoose";

import {
  AppError,
} from "../../errors/AppError.js";

import {
  INVITATION_STATUSES,
} from "./invitation.constants.js";

import Invitation from "./invitation.model.js";

/*
 * Convierte una invitación almacenada
 * en información segura para el owner.
 *
 * Converts a stored invitation into
 * safe information for the owner.
 */
function createPublicInvitation(
  invitation,
) {
  return {
    id:
      invitation._id.toString(),

    email:
      invitation.email,

    role:
      invitation.role,

    companyId:
      invitation.companyId.toString(),

    invitedBy:
      invitation.invitedBy.toString(),

    status:
      invitation.status,

    expiresAt:
      invitation.expiresAt,

    acceptedAt:
      invitation.acceptedAt,

    revokedAt:
      invitation.revokedAt,

    acceptedUserId:
      invitation.acceptedUserId
        ? invitation.acceptedUserId.toString()
        : null,

    createdAt:
      invitation.createdAt,

    updatedAt:
      invitation.updatedAt,
  };
}

/*
 * Lista las invitaciones pertenecientes
 * a la empresa del owner autenticado.
 *
 * Lists the invitations belonging
 * to the authenticated owner's company.
 */
export async function listInvitations({
  companyId,
  now = new Date(),
}) {
  /*
   * companyId procede del Access Token,
   * pero el servicio también protege
   * directamente su contrato.
   *
   * companyId comes from the Access Token,
   * but the service also protects
   * its contract directly.
   */
  if (
    !companyId ||
    !Types.ObjectId.isValid(
      companyId,
    )
  ) {
    throw new AppError({
      message:
        "A company membership is required to list invitations.",

      statusCode: 403,

      code:
        "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * Actualiza las invitaciones pendientes
   * cuya fecha de vencimiento ya pasó.
   *
   * Updates pending invitations whose
   * expiration date has already passed.
   *
   * Esto evita mostrar como pending una
   * invitación que ya no puede utilizarse.
   *
   * This prevents displaying an invitation
   * as pending when it can no longer be used.
   */
  await Invitation.updateMany(
    {
      companyId,

      status:
        INVITATION_STATUSES.PENDING,

      expiresAt: {
        $lte:
          now,
      },
    },
    {
      $set: {
        status:
          INVITATION_STATUSES.EXPIRED,
      },
    },
    {
      runValidators:
        true,
    },
  ).exec();

  /*
   * Consulta solamente las invitaciones
   * pertenecientes a la empresa autenticada.
   *
   * Retrieves only the invitations
   * belonging to the authenticated company.
   *
   * El índice companyId + createdAt optimiza
   * este ordenamiento.
   *
   * The companyId + createdAt index optimizes
   * this sorting operation.
   */
  const invitations =
    await Invitation.find({
      companyId,
    })
      .sort({
        createdAt: -1,
      })
      .exec();

  return invitations.map(
    createPublicInvitation,
  );
}

// Cuando el owner consulte sus invitaciones:

// validar companyId
//         ↓
// marcar como expired las pendientes vencidas
//         ↓
// buscar solo invitaciones de esa empresa
//         ↓
// ordenar desde la más reciente
//         ↓
// devolver información segura