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
  createWorkspace,
} from "../../src/modules/workspaces/workspace.service.js";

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
 * Crea una entrada válida para
 * el servicio createWorkspace().
 *
 * Creates valid input for
 * the createWorkspace() service.
 */
function createValidInput(
  overrides = {},
) {
  return {
    name:
      "Talara ER-102",

    viewerState:
      createValidViewerState(),

    companyId:
      new Types.ObjectId()
        .toString(),

    createdBy:
      new Types.ObjectId()
        .toString(),

    ...overrides,
  };
}

/*
 * Crea un documento simulado devuelto
 * por Workspace.create().
 *
 * Creates a mocked document returned
 * by Workspace.create().
 */
function createStoredWorkspace({
  name,
  viewerState,
  companyId,
  createdBy,
}) {
  return {
    _id:
      new Types.ObjectId(),

    name,

    companyId:
      new Types.ObjectId(
        companyId,
      ),

    createdBy:
      new Types.ObjectId(
        createdBy,
      ),

    updatedBy:
      new Types.ObjectId(
        createdBy,
      ),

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
        "2026-08-02T23:00:00.000Z",
      ),

    updatedAt:
      new Date(
        "2026-08-02T23:00:00.000Z",
      ),
  };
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
 * de crear Workspaces.
 *
 * Tests for the service responsible
 * for creating Workspaces.
 */
describe(
  "Create Workspace service / Servicio de creación de Workspace",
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
     * Comprueba la creación completa,
     * normalización y respuesta pública.
     *
     * Checks complete creation,
     * normalization, and public response.
     */
    it(
      "creates a normalized Workspace and returns public data / crea un Workspace normalizado y devuelve datos públicos",
      async () => {
        const input =
          createValidInput({
            name:
              "  Talara ER-102  ",

            viewerState:
              createValidViewerState({
                verticalSectionDirection:
                  "-10",
              }),
          });

        const normalizedViewerState =
          createValidViewerState({
            verticalSectionDirection:
              350,
          });

        const storedWorkspace =
          createStoredWorkspace({
            name:
              "Talara ER-102",

            viewerState:
              normalizedViewerState,

            companyId:
              input.companyId,

            createdBy:
              input.createdBy,
          });

        const createSpy =
          vi
            .spyOn(
              Workspace,
              "create",
            )
            .mockResolvedValue(
              storedWorkspace,
            );

        const result =
          await createWorkspace(
            input,
          );

        /*
         * El modelo recibe únicamente datos
         * validados y normalizados.
         *
         * The model receives only validated
         * and normalized data.
         */
        expect(
          createSpy,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          createSpy,
        ).toHaveBeenCalledWith({
          name:
            "Talara ER-102",

          viewerState:
            normalizedViewerState,

          companyId:
            input.companyId,

          createdBy:
            input.createdBy,

          updatedBy:
            input.createdBy,
        });

        /*
         * La respuesta pública mantiene
         * los datos técnicos necesarios.
         *
         * The public response preserves
         * the required technical data.
         */
        expect(
          result,
        ).toEqual({
          id:
            storedWorkspace
              ._id
              .toString(),

          name:
            "Talara ER-102",

          companyId:
            input.companyId,

          createdBy:
            input.createdBy,

          updatedBy:
            input.createdBy,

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

        /*
         * Los campos de eliminación lógica
         * no se exponen al cliente.
         *
         * Soft-deletion fields are not
         * exposed to the client.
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
     * Comprueba que el servicio acepte
     * ObjectId como objeto o texto.
     *
     * Checks that the service accepts
     * ObjectId as an object or string.
     */
    it(
      "accepts ObjectId objects for authenticated identity / acepta objetos ObjectId para la identidad autenticada",
      async () => {
        const companyId =
          new Types.ObjectId();

        const createdBy =
          new Types.ObjectId();

        const input =
          createValidInput({
            companyId,

            createdBy,
          });

        const storedWorkspace =
          createStoredWorkspace({
            name:
              input.name,

            viewerState:
              input.viewerState,

            companyId:
              companyId.toString(),

            createdBy:
              createdBy.toString(),
          });

        const createSpy =
          vi
            .spyOn(
              Workspace,
              "create",
            )
            .mockResolvedValue(
              storedWorkspace,
            );

        const result =
          await createWorkspace(
            input,
          );

        expect(
          createSpy,
        ).toHaveBeenCalledWith(
          expect.objectContaining({
            companyId:
              companyId.toString(),

            createdBy:
              createdBy.toString(),

            updatedBy:
              createdBy.toString(),
          }),
        );

        expect(
          result.companyId,
        ).toBe(
          companyId.toString(),
        );

        expect(
          result.createdBy,
        ).toBe(
          createdBy.toString(),
        );
      },
    );

    /*
     * Impide crear un Workspace sin
     * una empresa válida.
     *
     * Prevents creating a Workspace
     * without a valid company.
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

        const createSpy =
          vi.spyOn(
            Workspace,
            "create",
          );

        for (
          const companyId
          of invalidCompanyIds
        ) {
          const error =
            await captureAsyncError(
              () =>
                createWorkspace(
                  createValidInput({
                    companyId,
                  }),
                ),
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
              "A company membership is required to create a Workspace.",

            statusCode:
              403,

            code:
              "COMPANY_MEMBERSHIP_REQUIRED",
          });
        }

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Impide crear un Workspace sin
     * un usuario autenticado válido.
     *
     * Prevents creating a Workspace
     * without a valid authenticated user.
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

        const createSpy =
          vi.spyOn(
            Workspace,
            "create",
          );

        for (
          const createdBy
          of invalidUserIds
        ) {
          const error =
            await captureAsyncError(
              () =>
                createWorkspace(
                  createValidInput({
                    createdBy,
                  }),
                ),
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
              "A valid authenticated user is required.",

            statusCode:
              401,

            code:
              "AUTHENTICATION_REQUIRED",
          });
        }

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el servicio proteja
     * su propio contrato de entrada.
     *
     * Checks that the service protects
     * its own input contract.
     */
    it(
      "rejects invalid Workspace data with validation details / rechaza datos inválidos del Workspace con detalles de validación",
      async () => {
        const createSpy =
          vi.spyOn(
            Workspace,
            "create",
          );

        const error =
          await captureAsyncError(
            () =>
              createWorkspace(
                createValidInput({
                  name:
                    "A",

                  viewerState:
                    createValidViewerState({
                      verticalSectionDirection:
                        "north",
                    }),
                }),
              ),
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
            "The Workspace contains invalid data.",

          statusCode:
            400,

          code:
            "INVALID_WORKSPACE_DATA",
        });

        expect(
          error.details,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field:
                "name",

              message:
                expect.any(
                  String,
                ),
            }),

            expect.objectContaining({
              field:
                "viewerState.verticalSectionDirection",

              message:
                expect.any(
                  String,
                ),
            }),
          ]),
        );

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Impide enviar resultados calculados
     * dentro de las estaciones originales.
     *
     * Prevents submitting calculated results
     * inside original survey stations.
     */
    it(
      "rejects calculated trajectory fields before persistence / rechaza campos calculados de trayectoria antes de persistir",
      async () => {
        const createSpy =
          vi.spyOn(
            Workspace,
            "create",
          );

        const error =
          await captureAsyncError(
            () =>
              createWorkspace(
                createValidInput({
                  viewerState:
                    createValidViewerState({
                      plannedSurveys: [
                        createValidStation({
                          tvd:
                            995,

                          north:
                            20,

                          east:
                            15,

                          dls:
                            1.2,

                          verticalSection:
                            24,
                        }),
                      ],
                    }),
                }),
              ),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error,
        ).toMatchObject({
          statusCode:
            400,

          code:
            "INVALID_WORKSPACE_DATA",
        });

        expect(
          error.details,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field:
                "viewerState.plannedSurveys.0",

              validationCode:
                "unrecognized_keys",
            }),
          ]),
        );

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba el error cuando Date/Time
     * no aumenta estrictamente.
     *
     * Checks the error when Date/Time
     * does not increase strictly.
     */
    it(
      "rejects non-increasing survey Date/Time values / rechaza valores no crecientes de fecha y hora del survey",
      async () => {
        const createSpy =
          vi.spyOn(
            Workspace,
            "create",
          );

        const error =
          await captureAsyncError(
            () =>
              createWorkspace(
                createValidInput({
                  viewerState:
                    createValidViewerState({
                      plannedSurveys: [
                        createValidStation({
                          dateTime:
                            "2026-07-30T15:30:00.4",
                        }),

                        createValidStation({
                          md:
                            1010,

                          dateTime:
                            "2026-07-30T15:30:00.400",
                        }),
                      ],
                    }),
                }),
              ),
          );

        expect(
          error,
        ).toBeInstanceOf(
          AppError,
        );

        expect(
          error,
        ).toMatchObject({
          statusCode:
            400,

          code:
            "INVALID_WORKSPACE_DATA",
        });

        expect(
          error.details,
        ).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field:
                "viewerState.plannedSurveys.1.dateTime",

              message:
                "Survey Date/Time values must increase strictly between stations.",
            }),
          ]),
        );

        expect(
          createSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Los errores inesperados de persistencia
     * deben continuar hacia el controlador.
     *
     * Unexpected persistence errors must
     * continue toward the controller.
     */
    it(
      "propagates unexpected persistence errors / propaga errores inesperados de persistencia",
      async () => {
        const databaseError =
          new Error(
            "Database unavailable.",
          );

        vi
          .spyOn(
            Workspace,
            "create",
          )
          .mockRejectedValue(
            databaseError,
          );

        await expect(
          createWorkspace(
            createValidInput(),
          ),
        ).rejects.toBe(
          databaseError,
        );
      },
    );
  },
);