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
  updateWorkspace,
} from "../../src/modules/workspaces/workspaceUpdate.service.js";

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

      createValidStation({
        md:
          1010,

        inc:
          11,

        azi:
          91,

        dateTime:
          "2026-07-30T15:31:00",
      }),
    ],

    actualSurveys: [
      createValidStation({
        dateTime:
          "2026-07-30T15:30:10",
      }),

      createValidStation({
        md:
          1008,

        inc:
          10.8,

        azi:
          90.7,

        dateTime:
          "2026-07-30T15:31:10",
      }),
    ],

    verticalSectionDirection:
      90,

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

  createdBy =
    new Types.ObjectId(),

  updatedBy =
    new Types.ObjectId(),

  name =
    "Talara ER-102 Updated",

  viewerState =
    createValidViewerState(),
} = {}) {
  return {
    _id:
      workspaceId,

    name,

    companyId,

    createdBy,

    updatedBy,

    schemaVersion:
      WORKSPACE_SCHEMA_VERSION,

    coreVersion:
      WORKSPACE_CORE_VERSION,

    viewerState,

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
        "2026-08-04T08:00:00.000Z",
      ),
  };
}

/*
 * Crea una consulta simulada compatible con:
 *
 * Workspace.findOneAndUpdate()
 *   .exec()
 *
 * Creates a mocked query compatible with:
 *
 * Workspace.findOneAndUpdate()
 *   .exec()
 */
function createFindOneAndUpdateQueryMock({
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
 * Pruebas del servicio encargado
 * de actualizar Workspaces.
 *
 * Tests for the service responsible
 * for updating Workspaces.
 */
describe(
  "Update Workspace service / Servicio de actualización de Workspace",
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
     * Comprueba la validación, normalización,
     * consulta protegida y respuesta pública.
     *
     * Checks validation, normalization,
     * protected query, and public response.
     */
    it(
      "updates normalized Workspace data and records the authenticated user / actualiza datos normalizados del Workspace y registra al usuario autenticado",
      async () => {
        const workspaceId =
          new Types.ObjectId();

        const companyId =
          new Types.ObjectId();

        const createdBy =
          new Types.ObjectId();

        const updatedBy =
          new Types.ObjectId();

        const normalizedViewerState =
          createValidViewerState({
            verticalSectionDirection:
              350,
          });

        const storedWorkspace =
          createStoredWorkspace({
            workspaceId,

            companyId,

            createdBy,

            updatedBy,

            name:
              "Talara ER-102 Updated",

            viewerState:
              normalizedViewerState,
          });

        const query =
          createFindOneAndUpdateQueryMock({
            result:
              storedWorkspace,
          });

        const findOneAndUpdateSpy =
          vi
            .spyOn(
              Workspace,
              "findOneAndUpdate",
            )
            .mockReturnValue(
              query,
            );

        const result =
          await updateWorkspace({
            workspaceId:
              workspaceId.toString(),

            companyId:
              companyId.toString(),

            updatedBy:
              updatedBy.toString(),

            updates: {
              name:
                "  Talara ER-102 Updated  ",

              viewerState:
                createValidViewerState({
                  verticalSectionDirection:
                    "-10",
                }),
            },
          });

        /*
         * La consulta debe proteger:
         *
         * The query must protect:
         *
         * - workspaceId;
         * - companyId;
         * - soft delete.
         */
        expect(
          findOneAndUpdateSpy,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          findOneAndUpdateSpy,
        ).toHaveBeenCalledWith(
          {
            _id:
              workspaceId.toString(),

            companyId:
              companyId.toString(),

            isDeleted:
              false,
          },
          {
            $set: {
              name:
                "Talara ER-102 Updated",

              viewerState:
                normalizedViewerState,

              updatedBy:
                updatedBy.toString(),
            },
          },
          {
          returnDocument:
    "after",

            runValidators:
              true,
          },
        );

        expect(
          query.exec,
        ).toHaveBeenCalledTimes(
          1,
        );

        /*
         * Debe devolver la representación
         * pública del documento actualizado.
         *
         * It must return the public representation
         * of the updated document.
         */
        expect(
          result,
        ).toEqual({
          id:
            workspaceId.toString(),

          name:
            "Talara ER-102 Updated",

          companyId:
            companyId.toString(),

          createdBy:
            createdBy.toString(),

          updatedBy:
            updatedBy.toString(),

          schemaVersion:
            WORKSPACE_SCHEMA_VERSION,

          coreVersion:
            WORKSPACE_CORE_VERSION,

          viewerState:
            normalizedViewerState,

          createdAt:
            storedWorkspace.createdAt,

          updatedAt:
            storedWorkspace.updatedAt,
        });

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
     * Comprueba que los identificadores puedan
     * recibirse también como ObjectId.
     *
     * Checks that identifiers may also
     * be received as ObjectId objects.
     */
    it(
      "accepts ObjectId objects for authenticated and Workspace identifiers / acepta objetos ObjectId para los identificadores autenticados y del Workspace",
      async () => {
        const workspaceId =
          new Types.ObjectId();

        const companyId =
          new Types.ObjectId();

        const updatedBy =
          new Types.ObjectId();

        const storedWorkspace =
          createStoredWorkspace({
            workspaceId,

            companyId,

            updatedBy,

            name:
              "Piura ER-205 Updated",
          });

        const query =
          createFindOneAndUpdateQueryMock({
            result:
              storedWorkspace,
          });

        const findOneAndUpdateSpy =
          vi
            .spyOn(
              Workspace,
              "findOneAndUpdate",
            )
            .mockReturnValue(
              query,
            );

        const result =
          await updateWorkspace({
            workspaceId,

            companyId,

            updatedBy,

            updates: {
              name:
                "Piura ER-205 Updated",
            },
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
          result.updatedBy,
        ).toBe(
          updatedBy.toString(),
        );

        expect(
          findOneAndUpdateSpy,
        ).toHaveBeenCalledWith(
          {
            _id:
              workspaceId,

            companyId,

            isDeleted:
              false,
          },
          {
            $set: {
              name:
                "Piura ER-205 Updated",

              updatedBy,
            },
          },
          {
           returnDocument:
    "after",

            runValidators:
              true,
          },
        );
      },
    );

    /*
     * Impide actualizar Workspaces sin
     * una empresa autenticada válida.
     *
     * Prevents updating Workspaces without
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

        const findOneAndUpdateSpy =
          vi.spyOn(
            Workspace,
            "findOneAndUpdate",
          );

        for (
          const companyId
          of invalidCompanyIds
        ) {
          const error =
            await captureAsyncError(
              () =>
                updateWorkspace({
                  workspaceId:
                    new Types.ObjectId()
                      .toString(),

                  companyId,

                  updatedBy:
                    new Types.ObjectId()
                      .toString(),

                  updates: {
                    name:
                      "Talara ER-102 Updated",
                  },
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
              "A company membership is required to update a Workspace.",

            statusCode:
              403,

            code:
              "COMPANY_MEMBERSHIP_REQUIRED",
          });
        }

        expect(
          findOneAndUpdateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Impide actualizar sin identificar
     * al usuario autenticado.
     *
     * Prevents updating without identifying
     * the authenticated user.
     */
    it(
      "requires a valid authenticated user / requiere un usuario autenticado válido",
      async () => {
        const invalidUserIds = [
          undefined,
          null,
          "",
          "invalid-user-id",
        ];

        const companyId =
          new Types.ObjectId()
            .toString();

        const findOneAndUpdateSpy =
          vi.spyOn(
            Workspace,
            "findOneAndUpdate",
          );

        for (
          const updatedBy
          of invalidUserIds
        ) {
          const error =
            await captureAsyncError(
              () =>
                updateWorkspace({
                  workspaceId:
                    new Types.ObjectId()
                      .toString(),

                  companyId,

                  updatedBy,

                  updates: {
                    name:
                      "Talara ER-102 Updated",
                  },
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
              "An authenticated user is required to update a Workspace.",

            statusCode:
              401,

            code:
              "AUTHENTICATION_REQUIRED",
          });
        }

        expect(
          findOneAndUpdateSpy,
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

        const updatedBy =
          new Types.ObjectId()
            .toString();

        const findOneAndUpdateSpy =
          vi.spyOn(
            Workspace,
            "findOneAndUpdate",
          );

        for (
          const workspaceId
          of invalidWorkspaceIds
        ) {
          const error =
            await captureAsyncError(
              () =>
                updateWorkspace({
                  workspaceId,

                  companyId,

                  updatedBy,

                  updates: {
                    name:
                      "Talara ER-102 Updated",
                  },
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
          findOneAndUpdateSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Rechaza actualizaciones vacías, inválidas
     * o con campos controlados por el backend.
     *
     * Rejects empty or invalid updates
     * and backend-controlled fields.
     */
    it(
      "rejects invalid Workspace update data with validation details / rechaza datos inválidos de actualización del Workspace con detalles de validación",
      async () => {
        const invalidUpdates = [
          {},

          {
            name:
              "A",
          },

          {
            name:
              "Talara ER-102 Updated",

            companyId:
              new Types.ObjectId()
                .toString(),
          },

          {
            viewerState: {
              unitSystem:
                WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET,
            },
          },
        ];

        const findOneAndUpdateSpy =
          vi.spyOn(
            Workspace,
            "findOneAndUpdate",
          );

        for (
          const updates
          of invalidUpdates
        ) {
          const error =
            await captureAsyncError(
              () =>
                updateWorkspace({
                  workspaceId:
                    new Types.ObjectId()
                      .toString(),

                  companyId:
                    new Types.ObjectId()
                      .toString(),

                  updatedBy:
                    new Types.ObjectId()
                      .toString(),

                  updates,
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
              "The Workspace update data is invalid.",

            statusCode:
              400,

            code:
              "INVALID_WORKSPACE_DATA",
          });

          expect(
            Array.isArray(
              error.details,
            ),
          ).toBe(
            true,
          );

          expect(
            error.details.length,
          ).toBeGreaterThan(
            0,
          );
        }

        expect(
          findOneAndUpdateSpy,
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
          createFindOneAndUpdateQueryMock({
            result:
              null,
          });

        vi
          .spyOn(
            Workspace,
            "findOneAndUpdate",
          )
          .mockReturnValue(
            query,
          );

        const error =
          await captureAsyncError(
            () =>
              updateWorkspace({
                workspaceId:
                  new Types.ObjectId()
                    .toString(),

                companyId:
                  new Types.ObjectId()
                    .toString(),

                updatedBy:
                  new Types.ObjectId()
                    .toString(),

                updates: {
                  name:
                    "Talara ER-102 Updated",
                },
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
          createFindOneAndUpdateQueryMock({
            error:
              databaseError,
          });

        vi
          .spyOn(
            Workspace,
            "findOneAndUpdate",
          )
          .mockReturnValue(
            query,
          );

        await expect(
          updateWorkspace({
            workspaceId:
              new Types.ObjectId()
                .toString(),

            companyId:
              new Types.ObjectId()
                .toString(),

            updatedBy:
              new Types.ObjectId()
                .toString(),

            updates: {
              name:
                "Talara ER-102 Updated",
            },
          }),
        ).rejects.toBe(
          databaseError,
        );
      },
    );
  },
);