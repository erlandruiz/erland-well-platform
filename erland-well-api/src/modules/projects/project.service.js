import {
  Types,
} from "mongoose";

import {
  AppError,
} from "../../errors/AppError.js";

import Project from "./project.model.js";

import {
  createPublicProject,
} from "./project.presenter.js";

import {
  createProjectSchema,
  updateProjectSchema,
} from "./project.schemas.js";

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
          : "project",

      validationCode:
        issue.code,

      message:
        issue.message,
    }),
  );
}

/*
 * Crea un nuevo Project dentro
 * de la empresa autenticada.
 *
 * Creates a new Project inside
 * the authenticated company.
 */
export async function createProject({
  name,
  geographicReferenceSystem,
  companyId,
  createdBy,
}) {
  /*
   * Todo Project debe pertenecer
   * a una empresa válida.
   *
   * Every Project must belong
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
        "A company membership is required to create a Project.",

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
   * La futura ruta HTTP también validará
   * el cuerpo antes de ejecutar el servicio.
   *
   * Sin embargo, el servicio protege
   * su propio contrato para poder reutilizarse
   * de forma segura desde otras partes.
   *
   * The future HTTP route will also validate
   * the request body before executing the service.
   *
   * However, the service protects its own
   * contract so it can be safely reused
   * from other parts of the application.
   */
  const validationResult =
    createProjectSchema.safeParse({
      name,

      geographicReferenceSystem,
    });

  if (
    !validationResult.success
  ) {
    throw new AppError({
      message:
        "The Project contains invalid data.",

      statusCode:
        400,

      code:
        "INVALID_PROJECT_DATA",

      details:
        formatValidationIssues(
          validationResult
            .error
            .issues,
        ),
    });
  }

  const validatedProject =
    validationResult.data;

  /*
   * El cliente nunca controla companyId,
   * createdBy ni updatedBy.
   *
   * The client never controls companyId,
   * createdBy, or updatedBy.
   */
  const project =
    await Project.create({
      name:
        validatedProject.name,

      geographicReferenceSystem:
        validatedProject
          .geographicReferenceSystem,

      companyId:
        companyId.toString(),

      createdBy:
        createdBy.toString(),

      /*
       * Durante la creación, el último usuario
       * que modificó el Project es también
       * quien lo creó.
       *
       * During creation, the last user who
       * modified the Project is also
       * the user who created it.
       */
      updatedBy:
        createdBy.toString(),
    });

  return createPublicProject(
    project,
  );
}

/*
 * Lista los Projects activos pertenecientes
 * a la empresa autenticada.
 *
 * Lists active Projects belonging
 * to the authenticated company.
 */
export async function listProjects({
  companyId,
}) {
  /*
   * Toda consulta de Projects debe estar
   * asociada a una empresa válida.
   *
   * Every Project query must be associated
   * with a valid company.
   */
  if (
    !companyId ||
    !Types.ObjectId.isValid(
      companyId,
    )
  ) {
    throw new AppError({
      message:
        "A company membership is required to list Projects.",

      statusCode:
        403,

      code:
        "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * La empresa autenticada funciona como
   * frontera de aislamiento multitenant.
   *
   * The authenticated company acts as
   * the multitenant isolation boundary.
   *
   * Los Projects eliminados lógicamente
   * tampoco forman parte de la lista.
   *
   * Soft-deleted Projects are also
   * excluded from the list.
   */
  const projects =
    await Project
      .find({
        companyId:
          companyId.toString(),

        isDeleted:
          false,
      })
      .sort({
        updatedAt:
          -1,
      });

  /*
   * Convierte cada documento persistente
   * en su representación pública.
   *
   * Converts each persistent document
   * into its public representation.
   */
  return projects.map(
    createPublicProject,
  );
}

/*
 * Recupera un Project activo perteneciente
 * a la empresa autenticada.
 *
 * Retrieves an active Project belonging
 * to the authenticated company.
 */
export async function getProjectById({
  projectId,
  companyId,
}) {
  /*
   * companyId procede de la identidad
   * autenticada, pero el servicio también
   * protege directamente su contrato.
   *
   * companyId comes from the authenticated
   * identity, but the service also protects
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
        "A company membership is required to retrieve a Project.",

      statusCode:
        403,

      code:
        "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * Valida el identificador del Project
   * antes de consultar MongoDB.
   *
   * Validates the Project identifier
   * before querying MongoDB.
   */
  if (
    !projectId ||
    !Types.ObjectId.isValid(
      projectId,
    )
  ) {
    throw new AppError({
      message:
        "A valid Project identifier is required.",

      statusCode:
        400,

      code:
        "INVALID_PROJECT_ID",
    });
  }

  /*
   * Busca únicamente un Project que:
   *
   * Retrieves only a Project that:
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
  const project =
    await Project
      .findOne({
        _id:
          projectId,

        companyId,

        isDeleted:
          false,
      })
      .exec();

  /*
   * Utiliza la misma respuesta cuando:
   *
   * Uses the same response when:
   *
   * - el Project no existe;
   * - the Project does not exist;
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
    !project
  ) {
    throw new AppError({
      message:
        "The Project was not found.",

      statusCode:
        404,

      code:
        "PROJECT_NOT_FOUND",
    });
  }

  /*
   * Devuelve solamente la representación
   * pública y segura del Project.
   *
   * Returns only the public and safe
   * Project representation.
   */
  return createPublicProject(
    project,
  );
}

/*
 * Actualiza parcialmente un Project activo
 * perteneciente a la empresa autenticada.
 *
 * Partially updates an active Project
 * belonging to the authenticated company.
 */
export async function updateProject({
  projectId,
  companyId,
  updatedBy,
  updates,
}) {
  /*
   * companyId procede de la identidad
   * autenticada, pero el servicio también
   * protege directamente su contrato.
   *
   * companyId comes from the authenticated
   * identity, but the service also protects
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
        "A company membership is required to update a Project.",

      statusCode:
        403,

      code:
        "COMPANY_MEMBERSHIP_REQUIRED",
    });
  }

  /*
   * updatedBy identifica al usuario
   * autenticado que realiza la modificación.
   *
   * updatedBy identifies the authenticated
   * user performing the modification.
   */
  if (
    !updatedBy ||
    !Types.ObjectId.isValid(
      updatedBy,
    )
  ) {
    throw new AppError({
      message:
        "An authenticated user is required to update a Project.",

      statusCode:
        401,

      code:
        "AUTHENTICATION_REQUIRED",
    });
  }

  /*
   * Valida el identificador del Project
   * antes de consultar MongoDB.
   *
   * Validates the Project identifier
   * before querying MongoDB.
   */
  if (
    !projectId ||
    !Types.ObjectId.isValid(
      projectId,
    )
  ) {
    throw new AppError({
      message:
        "A valid Project identifier is required.",

      statusCode:
        400,

      code:
        "INVALID_PROJECT_ID",
    });
  }

  /*
   * El servicio valida nuevamente
   * los datos de actualización.
   *
   * The service validates the update
   * data again.
   *
   * Solamente se permiten:
   *
   * Only these fields are allowed:
   *
   * - name
   * - geographicReferenceSystem
   */
  const validationResult =
    updateProjectSchema.safeParse(
      updates,
    );

  if (
    !validationResult.success
  ) {
    throw new AppError({
      message:
        "The Project update data is invalid.",

      statusCode:
        400,

      code:
        "INVALID_PROJECT_DATA",

      details:
        formatValidationIssues(
          validationResult
            .error
            .issues,
        ),
    });
  }

  /*
   * Actualiza únicamente un Project que:
   *
   * Updates only a Project that:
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
  const project =
    await Project
      .findOneAndUpdate(
        {
          _id:
            projectId,

          companyId:
            companyId.toString(),

          isDeleted:
            false,
        },
        {
          $set: {
            /*
             * Después de Zod, aquí solamente
             * quedan campos permitidos.
             *
             * After Zod validation, only
             * allowed fields remain here.
             */
            ...validationResult.data,

            /*
             * updatedBy nunca procede
             * del cuerpo enviado por el cliente.
             *
             * updatedBy never comes
             * from the client request body.
             */
            updatedBy:
              updatedBy.toString(),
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
          returnDocument:
            "after",

          /*
           * Mantiene activas las validaciones
           * definidas por Mongoose.
           *
           * Keeps Mongoose model
           * validators enabled.
           */
          runValidators:
            true,
        },
      )
      .exec();

  /*
   * La misma respuesta 404 se utiliza
   * cuando el Project:
   *
   * The same 404 response is used when
   * the Project:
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
  if (
    !project
  ) {
    throw new AppError({
      message:
        "The Project was not found.",

      statusCode:
        404,

      code:
        "PROJECT_NOT_FOUND",
    });
  }

  /*
   * Devuelve solamente la representación
   * pública y segura del Project.
   *
   * Returns only the public and safe
   * Project representation.
   */
  return createPublicProject(
    project,
  );
}