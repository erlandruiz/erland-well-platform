import { Types } from "mongoose";

import { AppError } from "../../errors/AppError.js";

import Workspace from "./workspace.model.js";

import { createPublicWorkspace } from "./workspace.presenter.js";

import { updateWorkspaceSchema } from "./workspace.schemas.js";

/*
 * Convierte los issues de Zod en detalles
 * seguros y útiles para la respuesta.
 *
 * Converts Zod issues into safe and useful
 * response details.
 */
function formatValidationIssues(issues) {
  return issues.map((issue) => ({
    path: issue.path.join("."),

    message: issue.message,
  }));
}

/*
 * Actualiza parcialmente un Workspace activo
 * perteneciente a la empresa autenticada.
 *
 * Partially updates an active Workspace
 * belonging to the authenticated company.
 */
export async function updateWorkspace({
  workspaceId,
  companyId,
  updatedBy,
  updates,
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
  if (!companyId || !Types.ObjectId.isValid(companyId)) {
    throw new AppError({
      message: "A company membership is required to update a Workspace.",

      statusCode: 403,

      code: "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * updatedBy identifica al usuario autenticado
   * que realiza la modificación.
   *
   * updatedBy identifies the authenticated user
   * performing the modification.
   */
  if (!updatedBy || !Types.ObjectId.isValid(updatedBy)) {
    throw new AppError({
      message: "An authenticated user is required to update a Workspace.",

      statusCode: 401,

      code: "AUTHENTICATION_REQUIRED",
    });
  }

  /*
   * Valida el identificador antes
   * de consultar MongoDB.
   *
   * Validates the identifier before
   * querying MongoDB.
   */
  if (!workspaceId || !Types.ObjectId.isValid(workspaceId)) {
    throw new AppError({
      message: "A valid Workspace identifier is required.",

      statusCode: 400,

      code: "INVALID_WORKSPACE_ID",
    });
  }

  /*
   * El servicio vuelve a validar el contrato,
   * aunque la ruta utilice validateBody().
   *
   * The service validates its contract again,
   * even when the route uses validateBody().
   */
  const validationResult = updateWorkspaceSchema.safeParse(updates);

  if (!validationResult.success) {
    throw new AppError({
      message: "The Workspace update data is invalid.",

      statusCode: 400,

      code: "INVALID_WORKSPACE_DATA",

      details: formatValidationIssues(validationResult.error.issues),
    });
  }

  /*
   * Actualiza únicamente un Workspace que:
   *
   * Updates only a Workspace that:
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
  const workspace = await Workspace.findOneAndUpdate(
    {
      _id: workspaceId,

      companyId,

      isDeleted: false,
    },
    {
      $set: {
        /*
         * Solo contiene name y/o viewerState
         * después de la validación estricta.
         *
         * Contains only name and/or viewerState
         * after strict validation.
         */
        ...validationResult.data,

        /*
         * updatedBy nunca procede
         * del cuerpo enviado por el cliente.
         *
         * updatedBy never comes
         * from the client request body.
         */
        updatedBy,
      },
    },
    {
      /*
       * Devuelve el documento después
       * de aplicar la actualización.
       *
       * Returns the document after
       * applying the update.
       */
      returnDocument: "after",

      /*
       * Mantiene activas las validaciones
       * definidas por el modelo.
       *
       * Keeps model validators enabled.
       */
      runValidators: true,
    },
  ).exec();

  /*
   * Utiliza HTTP 404 cuando el Workspace:
   *
   * Uses HTTP 404 when the Workspace:
   *
   * - no existe;
   * - does not exist;
   *
   * - pertenece a otra empresa;
   * - belongs to another company;
   *
   * - fue eliminado lógicamente.
   * - was soft-deleted.
   *
   * Esto evita revelar información
   * perteneciente a otras empresas.
   *
   * This prevents disclosing information
   * belonging to other companies.
   */
  if (!workspace) {
    throw new AppError({
      message: "The Workspace was not found.",

      statusCode: 404,

      code: "WORKSPACE_NOT_FOUND",
    });
  }

  /*
   * Devuelve solamente la representación
   * pública y segura del Workspace.
   *
   * Returns only the public and safe
   * Workspace representation.
   */
  return createPublicWorkspace(workspace);
}

/*
 * Flujo de actualización:
 *
 * Update flow:
 *
 * workspaceId + request.auth
 *          + request.body
 *               ↓
 * validar identificadores
 *               ↓
 * updateWorkspaceSchema
 *               ↓
 * buscar por _id + companyId + isDeleted false
 *               ↓
 * actualizar name y/o viewerState
 *               ↓
 * establecer updatedBy
 *               ↓
 * devolver Workspace público
 */
