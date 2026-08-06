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
 * Lista los Workspaces activos pertenecientes
 * a la empresa autenticada.
 *
 * Lists active Workspaces belonging
 * to the authenticated company.
 */
export async function listWorkspaces({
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
        "A company membership is required to list Workspaces.",

      statusCode:
        403,

      code:
        "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * Consulta únicamente los Workspaces
   * activos de la empresa autenticada.
   *
   * Retrieves only active Workspaces
   * from the authenticated company.
   *
   * isDeleted: false impide devolver
   * documentos eliminados lógicamente.
   *
   * isDeleted: false prevents returning
   * soft-deleted documents.
   */
  const workspaces =
    await Workspace.find({
      companyId,

      isDeleted:
        false,
    })
      /*
       * Muestra primero los Workspaces
       * modificados más recientemente.
       *
       * Shows the most recently modified
       * Workspaces first.
       *
       * Esta consulta utiliza el índice:
       *
       * This query uses the index:
       *
       * companyId + isDeleted + updatedAt
       */
      .sort({
        updatedAt:
          -1,
      })
      .exec();

  /*
   * Convierte cada documento persistente
   * en información pública.
   *
   * Converts every persistent document
   * into public information.
   */
  return workspaces.map(
    createPublicWorkspace,
  );
}

/*
 * Flujo del listado:
 *
 * Listing flow:
 *
 * request.auth.companyId
 *          ↓
 * validar companyId
 *          ↓
 * buscar isDeleted: false
 *          ↓
 * ordenar por updatedAt descendente
 *          ↓
 * createPublicWorkspace()
 *          ↓
 * devolver Workspaces públicos
 */