import {
  Types,
} from "mongoose";

import {
  AppError,
} from "../../errors/AppError.js";

import Workspace from "./workspace.model.js";

import { createPublicWorkspace } from "./workspace.presenter.js";

import {
  createWorkspaceSchema,
} from "./workspace.schemas.js";





/*
 * Convierte los issues de Zod en detalles
 * legibles para el error del servicio.
 *
 * Converts Zod issues into readable details
 * for the service error.
 */
function formatValidationIssues(
  issues,
) {
  return issues.map(
    (
      issue,
    ) => ({
      field:
        issue.path.length > 0
          ? issue.path.join(".")
          : "workspace",

      validationCode:
        issue.code,

      message:
        issue.message,
    }),
  );
}

/*
 * Crea un nuevo Workspace dentro
 * de la empresa autenticada.
 *
 * Creates a new Workspace inside
 * the authenticated company.
 */
export async function createWorkspace({
  name,
  viewerState,
  companyId,
  createdBy,
}) {
  /*
   * Todo Workspace debe pertenecer
   * a una empresa válida.
   *
   * Every Workspace must belong
   * to a valid company.
   */
  if (
    !companyId ||
    !Types.ObjectId.isValid(
      companyId,
    )
  ) {
    throw new AppError({
      message:
        "A company membership is required to create a Workspace.",

      statusCode:
        403,

      code:
        "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * createdBy debe provenir exclusivamente
   * de la identidad autenticada.
   *
   * createdBy must come exclusively
   * from the authenticated identity.
   */
  if (
    !createdBy ||
    !Types.ObjectId.isValid(
      createdBy,
    )
  ) {
    throw new AppError({
      message:
        "A valid authenticated user is required.",

      statusCode:
        401,

      code:
        "AUTHENTICATION_REQUIRED",
    });
  }

  /*
   * La ruta HTTP valida el cuerpo antes
   * de ejecutar el servicio.
   *
   * Sin embargo, el servicio también protege
   * su propio contrato para poder utilizarse
   * de forma segura desde otras partes.
   *
   * The HTTP route validates the body before
   * executing the service.
   *
   * However, the service also protects
   * its own contract so it can be safely
   * used from other parts of the application.
   */
  const validationResult =
    createWorkspaceSchema.safeParse({
      name,
      viewerState,
    });

  if (
    !validationResult.success
  ) {
    throw new AppError({
      message:
        "The Workspace contains invalid data.",

      statusCode:
        400,

      code:
        "INVALID_WORKSPACE_DATA",

      details:
        formatValidationIssues(
          validationResult
            .error
            .issues,
        ),
    });
  }

  const validatedWorkspace =
    validationResult.data;

  /*
   * El cliente nunca controla companyId,
   * createdBy ni updatedBy.
   *
   * The client never controls companyId,
   * createdBy, or updatedBy.
   */
  const workspace =
    await Workspace.create({
      name:
        validatedWorkspace.name,

      viewerState:
        validatedWorkspace
          .viewerState,

      companyId:
        companyId.toString(),

      createdBy:
        createdBy.toString(),

      /*
       * Durante la creación, el último usuario
       * que modificó el Workspace es también
       * quien lo creó.
       *
       * During creation, the last user who
       * modified the Workspace is also
       * the user who created it.
       */
      updatedBy:
        createdBy.toString(),
    });

  return createPublicWorkspace(
    workspace,
  );
}