import {
  Types,
} from "mongoose";

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  WORKSPACE_CORE_VERSION,
  WORKSPACE_SCHEMA_VERSION,
  WORKSPACE_TRAJECTORY_DISPLAY_MODES,
  WORKSPACE_VIEWER_UNIT_SYSTEMS,
} from "../../src/modules/workspaces/workspace.constants.js";

import Workspace from "../../src/modules/workspaces/workspace.model.js";

import {
  getWorkspaceById,
} from "../../src/modules/workspaces/workspaceRetrieval.service.js";

/*
 * Crea una estación válida reutilizable.
 *
 * Creates a reusable valid survey station.
 */
function createValidStation(
  overrides = {},
) {
  return {
    md:
      1000,

    inc:
      10,

    azi:
      90,

    dateTime:
      "2026-07-30T15:30:00",

    ...overrides,
  };
}

/*
 * Crea un estado válido del Viewer.
 *
 * Creates a valid Viewer state.
 */
function createValidViewerState(
  overrides = {},
) {
  return {
    unitSystem:
      WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET,

    plannedSurveys: [
      createValidStation(),
    ],

    actualSurveys: [
      createValidStation({
        dateTime:
          "2026-07-30T15:30:10",
      }),
    ],

    verticalSectionDirection:
      350,

    trajectoryDisplayMode:
      WORKSPACE_TRAJECTORY_DISPLAY_MODES.BOTH,

    ...overrides,
  };
}

/*
 * Crea un documento persistente simulado.
 *
 * Creates a mocked persistent document.
 */
function createStoredWorkspace({
  workspaceId =
    new Types.ObjectId(),

  companyId =
    new Types.ObjectId(),

  userId =
    new Types.ObjectId(),

  name =
    "Talara ER-102",
} = {}) {
  return {
    _id:
      workspaceId,

    name,

    companyId,

    createdBy:
      userId,

    updatedBy:
      userId,

    schemaVersion:
      WORKSPACE_SCHEMA_VERSION,

    coreVersion:
      WORKSPACE_CORE_VERSION,

    viewerState:
      createValidViewerState(),

    isDeleted:
      false,

    deletedAt:
      null,

    deletedBy:
      null,

    createdAt:
      new Date(
        "2026-08-04T04:38:32.281Z",
      ),

    updatedAt:
      new Date(
        "2026-08-04T04:38:32.281Z",
      ),
  };
}

/*
 * Crea una consulta simulada compatible con:
 *
 * Workspace.findOne()
 *   .exec()
 *
 * Creates a mocked query compatible with:
 *
 * Workspace.findOne()
 *   .exec()
 */
function createFindOneQueryMock({
  result,
  error,
}) {
  const query = {
    exec:
      vi.fn(),
  };

  if (
    error
  ) {
    query.exec.mockRejectedValue(
      error,
    );
  } else {
    query.exec.mockResolvedValue(
      result,
    );
  }

  return query;
}

/*
 * Captura el error generado por una
 * operación asíncrona.
 *
 * Captures the error generated
 * by an asynchronous operation.
 */
async function captureAsyncError(
  operation,
) {
  try {
    await operation();

    return null;
  } catch (error) {
    return error;
  }
}

/*
 * Pruebas del servicio encargado de recuperar
 * un Workspace mediante su identificador.
 *
 * Tests for the service responsible for retrieving
 * a Workspace by its identifier.
 */
describe(
  "Get Workspace by ID service / Servicio de obtención de Workspace por ID",
  () => {
    /*
     * Restaura todos los mocks después
     * de cada prueba.
     *
     * Restores every mock after
     * each test.
     */
    afterEach(
      () => {
        vi.restoreAllMocks();
      },
    );

    /*
     * Comprueba la consulta protegida
     * y la transformación pública.
     *
     * Checks the protected query
     * and public transformation.
     */
    it(
      "retrieves an active company Workspace and returns public data / recupera un Workspace activo de la empresa y devuelve datos públicos",
      async () => {
        const workspaceId =
          new Types.ObjectId();

        const companyId =
          new Types.ObjectId();

        const userId =
          new Types.ObjectId();

        const storedWorkspace =
          createStoredWorkspace({
            workspaceId,

            companyId,

            userId,
          });

        const query =
          createFindOneQueryMock({
            result:
              storedWorkspace,
          });

        const findOneSpy =
          vi
            .spyOn(
              Workspace,
              "findOne",
            )
            .mockReturnValue(
              query,
            );

        const result =
          await getWorkspaceById({
            workspaceId:
              workspaceId.toString(),

            companyId:
              companyId.toString(),
          });

        /*
         * La consulta debe proteger tanto
         * la empresa como el soft delete.
         *
         * The query must protect both
         * the company and soft deletion.
         */
        expect(
          findOneSpy,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          findOneSpy,
        ).toHaveBeenCalledWith({
          _id:
            workspaceId.toString(),

          companyId:
            companyId.toString(),

          isDeleted:
            false,
        });

        expect(
          query.exec,
        ).toHaveBeenCalledTimes(
          1,
        );

        /*
         * La respuesta debe utilizar
         * la representación pública.
         *
         * The response must use
         * the public representation.
         */
        expect(
          result,
        ).toEqual({
          id:
            workspaceId.toString(),

          name:
            "Talara ER-102",

          companyId:
            companyId.toString(),

          createdBy:
            userId.toString(),

          updatedBy:
            userId.toString(),

          schemaVersion:
            WORKSPACE_SCHEMA_VERSION,

          coreVersion:
            WORKSPACE_CORE_VERSION,

          viewerState:
            createValidViewerState(),

          createdAt:
            storedWorkspace.createdAt,

          updatedAt:
            storedWorkspace.updatedAt,
        });

        /*
         * Los campos internos del soft delete
         * no deben exponerse.
         *
         * Internal soft-delete fields
         * must not be exposed.
         */
        expect(
          result,
        ).not.toHaveProperty(
          "isDeleted",
        );

        expect(
          result,
        ).not.toHaveProperty(
          "deletedAt",
        );

        expect(
          result,
        ).not.toHaveProperty(
          "deletedBy",
        );
      },
    );

    /*
     * Comprueba que ambos identificadores
     * puedan recibirse como ObjectId.
     *
     * Checks that both identifiers
     * may be received as ObjectId objects.
     */
    it(
      "accepts ObjectId objects for Workspace and company identifiers / acepta objetos ObjectId para los identificadores del Workspace y la empresa",
      async () => {
        const workspaceId =
          new Types.ObjectId();

        const companyId =
          new Types.ObjectId();

        const storedWorkspace =
          createStoredWorkspace({
            workspaceId,

            companyId,
          });

        const query =
          createFindOneQueryMock({
            result:
              storedWorkspace,
          });

        const findOneSpy =
          vi
            .spyOn(
              Workspace,
              "findOne",
            )
            .mockReturnValue(
              query,
            );

        const result =
          await getWorkspaceById({
            workspaceId,

            companyId,
          });

        expect(
          result.id,
        ).toBe(
          workspaceId.toString(),
        );

        expect(
          result.companyId,
        ).toBe(
          companyId.toString(),
        );

        expect(
          findOneSpy,
        ).toHaveBeenCalledWith({
          _id:
            workspaceId,

          companyId,

          isDeleted:
            false,
        });
      },
    );

    /*
     * Impide recuperar Workspaces sin
     * una empresa autenticada válida.
     *
     * Prevents retrieving Workspaces without
     * a valid authenticated company.
     */
    it(
      "requires a valid company membership / requiere una pertenencia válida a una empresa",
      async () => {
        const invalidCompanyIds = [
          undefined,
          null,
          "",
          "invalid-company-id",
        ];

        const findOneSpy =
          vi.spyOn(
            Workspace,
            "findOne",
          );

        for (
          const companyId
          of invalidCompanyIds
        ) {
          const error =
            await captureAsyncError(
              () =>
                getWorkspaceById({
                  workspaceId:
                    new Types.ObjectId()
                      .toString(),

                  companyId,
                }),
            );

          expect(
            error,
          ).toBeInstanceOf(
            AppError,
          );

          expect(
            error,
          ).toMatchObject({
            message:
              "A company membership is required to retrieve a Workspace.",

            statusCode:
              403,

            code:
              "COMPANY_MEMBERSHIP_REQUIRED",
          });
        }

        expect(
          findOneSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Impide consultar MongoDB cuando
     * workspaceId no es válido.
     *
     * Prevents querying MongoDB when
     * workspaceId is invalid.
     */
    it(
      "requires a valid Workspace identifier / requiere un identificador válido de Workspace",
      async () => {
        const invalidWorkspaceIds = [
          undefined,
          null,
          "",
          "invalid-workspace-id",
        ];

        const companyId =
          new Types.ObjectId()
            .toString();

        const findOneSpy =
          vi.spyOn(
            Workspace,
            "findOne",
          );

        for (
          const workspaceId
          of invalidWorkspaceIds
        ) {
          const error =
            await captureAsyncError(
              () =>
                getWorkspaceById({
                  workspaceId,

                  companyId,
                }),
            );

          expect(
            error,
          ).toBeInstanceOf(
            AppError,
          );

          expect(
            error,
          ).toMatchObject({
            message:
              "A valid Workspace identifier is required.",

            statusCode:
              400,

            code:
              "INVALID_WORKSPACE_ID",
          });
        }

        expect(
          findOneSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Utiliza el mismo error cuando el Workspace
     * no existe, pertenece a otra empresa
     * o fue eliminado lógicamente.
     *
     * Uses the same error when the Workspace
     * does not exist, belongs to another company,
     * or was soft-deleted.
     */
    it(
      "returns HTTP 404 information when the Workspace is unavailable / devuelve información HTTP 404 cuando el Workspace no está disponible",
      async () => {
        const query =
          createFindOneQueryMock({
            result:
              null,
          });

        vi
          .spyOn(
            Workspace,
            "findOne",
          )
          .mockReturnValue(
            query,
          );

        const error =
          await captureAsyncError(
            () =>
              getWorkspaceById({
                workspaceId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  new Types.ObjectId()
                    .toString(),
              }),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error,
        ).toMatchObject({
          message:
            "The Workspace was not found.",

          statusCode:
            404,

          code:
            "WORKSPACE_NOT_FOUND",
        });

        expect(
          query.exec,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );

    /*
     * Los errores inesperados de MongoDB
     * deben continuar hacia el controlador.
     *
     * Unexpected MongoDB errors must
     * continue toward the controller.
     */
    it(
      "propagates unexpected database errors / propaga errores inesperados de la base de datos",
      async () => {
        const databaseError =
          new Error(
            "Database unavailable.",
          );

        const query =
          createFindOneQueryMock({
            error:
              databaseError,
          });

        vi
          .spyOn(
            Workspace,
            "findOne",
          )
          .mockReturnValue(
            query,
          );

        await expect(
          getWorkspaceById({
            workspaceId:
              new Types.ObjectId()
                .toString(),

            companyId:
              new Types.ObjectId()
                .toString(),
          }),
        ).rejects.toBe(
          databaseError,
        );
      },
    );
  },
);