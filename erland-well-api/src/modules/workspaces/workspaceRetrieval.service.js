import {
  Types,
} from "mongoose";

import {
  AppError,
} from "../../errors/AppError.js";

import Workspace from "./workspace.model.js";

import {
  createPublicWorkspace,
} from "./workspace.presenter.js";

/*
 * Recupera un Workspace activo perteneciente
 * a la empresa autenticada.
 *
 * Retrieves an active Workspace belonging
 * to the authenticated company.
 */
export async function getWorkspaceById({
  workspaceId,
  companyId,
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
        "A company membership is required to retrieve a Workspace.",

      statusCode:
        403,

      code:
        "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * Valida el identificador antes
   * de consultar MongoDB.
   *
   * Validates the identifier before
   * querying MongoDB.
   */
  if (
    !workspaceId ||
    !Types.ObjectId.isValid(
      workspaceId,
    )
  ) {
    throw new AppError({
      message:
        "A valid Workspace identifier is required.",

      statusCode:
        400,

      code:
        "INVALID_WORKSPACE_ID",
    });
  }

  /*
   * Busca únicamente un Workspace:
   *
   * Retrieves only a Workspace that:
   *
   * - tenga el identificador solicitado;
   * - has the requested identifier;
   *
   * - pertenezca a la empresa autenticada;
   * - belongs to the authenticated company;
   *
   * - no haya sido eliminado lógicamente.
   * - has not been soft-deleted.
   */
  const workspace =
    await Workspace.findOne({
      _id:
        workspaceId,

      companyId,

      isDeleted:
        false,
    })
      .exec();

  /*
   * Utiliza la misma respuesta para:
   *
   * Uses the same response when:
   *
   * - el Workspace no existe;
   * - the Workspace does not exist;
   *
   * - pertenece a otra empresa;
   * - it belongs to another company;
   *
   * - fue eliminado lógicamente.
   * - it was soft-deleted.
   *
   * Esto evita revelar la existencia
   * de información de otras empresas.
   *
   * This prevents revealing the existence
   * of data belonging to other companies.
   */
  if (
    !workspace
  ) {
    throw new AppError({
      message:
        "The Workspace was not found.",

      statusCode:
        404,

      code:
        "WORKSPACE_NOT_FOUND",
    });
  }

  /*
   * Devuelve solamente la representación
   * pública y segura del Workspace.
   *
   * Returns only the public and safe
   * Workspace representation.
   */
  return createPublicWorkspace(
    workspace,
  );
}

/*
 * Flujo de recuperación:
 *
 * Retrieval flow:
 *
 * workspaceId + request.auth.companyId
 *                 ↓
 * validar ambos identificadores
 *                 ↓
 * buscar por _id + companyId + isDeleted false
 *                 ↓
 * no encontrado → HTTP 404
 *                 ↓
 * createPublicWorkspace()
 *                 ↓
 * devolver Workspace público
 */