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
  listWorkspaces,
} from "../../src/modules/workspaces/workspaceListing.service.js";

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
  name,
  companyId,
  createdBy,
  updatedAt,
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
        "2026-08-01T12:00:00.000Z",
      ),

    updatedAt,
  };
}

/*
 * Crea una consulta simulada compatible con:
 *
 * Workspace.find()
 *   .sort()
 *   .exec()
 *
 * Creates a mocked query compatible with:
 *
 * Workspace.find()
 *   .sort()
 *   .exec()
 */
function createFindQueryMock({
  result,
  error,
}) {
  const query = {
    sort:
      vi.fn(),

    exec:
      vi.fn(),
  };

  query.sort.mockReturnValue(
    query,
  );

  if (error) {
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
 * de listar Workspaces.
 *
 * Tests for the service responsible
 * for listing Workspaces.
 */
describe(
  "List Workspaces service / Servicio de listado de Workspaces",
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
     * Comprueba la consulta, el ordenamiento
     * y la transformación pública.
     *
     * Checks the query, sorting,
     * and public transformation.
     */
    it(
      "lists active company Workspaces ordered by latest update / lista los Workspaces activos de la empresa ordenados por la actualización más reciente",
      async () => {
        const companyId =
          new Types.ObjectId()
            .toString();

        const userId =
          new Types.ObjectId()
            .toString();

        const firstWorkspace =
          createStoredWorkspace({
            name:
              "Talara ER-102",

            companyId,

            createdBy:
              userId,

            updatedAt:
              new Date(
                "2026-08-03T02:30:00.000Z",
              ),
          });

        const secondWorkspace =
          createStoredWorkspace({
            name:
              "Piura ER-205",

            companyId,

            createdBy:
              userId,

            updatedAt:
              new Date(
                "2026-08-02T18:00:00.000Z",
              ),
          });

        /*
         * MongoDB ya devolvería los documentos
         * en el orden solicitado.
         *
         * MongoDB would already return documents
         * in the requested order.
         */
        const query =
          createFindQueryMock({
            result: [
              firstWorkspace,
              secondWorkspace,
            ],
          });

        const findSpy =
          vi
            .spyOn(
              Workspace,
              "find",
            )
            .mockReturnValue(
              query,
            );

        const result =
          await listWorkspaces({
            companyId,
          });

        expect(
          findSpy,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          findSpy,
        ).toHaveBeenCalledWith({
          companyId,

          isDeleted:
            false,
        });

        expect(
          query.sort,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          query.sort,
        ).toHaveBeenCalledWith({
          updatedAt:
            -1,
        });

        expect(
          query.exec,
        ).toHaveBeenCalledTimes(
          1,
        );

        /*
         * El orden de MongoDB debe conservarse
         * en la respuesta pública.
         *
         * The MongoDB order must be preserved
         * in the public response.
         */
        expect(
          result,
        ).toHaveLength(
          2,
        );

        expect(
          result.map(
            (
              workspace,
            ) =>
              workspace.name,
          ),
        ).toEqual([
          "Talara ER-102",
          "Piura ER-205",
        ]);

        expect(
          result[0],
        ).toEqual({
          id:
            firstWorkspace
              ._id
              .toString(),

          name:
            firstWorkspace.name,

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

          createdAt:
            firstWorkspace.createdAt,

          updatedAt:
            firstWorkspace.updatedAt,
        });

        /*
         * No deben exponerse campos internos
         * de eliminación lógica.
         *
         * Internal soft-deletion fields
         * must not be exposed.
         */
        expect(
          result[0],
        ).not.toHaveProperty(
          "isDeleted",
        );

        expect(
          result[0],
        ).not.toHaveProperty(
          "deletedAt",
        );

        expect(
          result[0],
        ).not.toHaveProperty(
          "deletedBy",
        );
      },
    );

    /*
     * Comprueba que companyId pueda recibirse
     * también como ObjectId.
     *
     * Checks that companyId may also
     * be received as an ObjectId.
     */
    it(
      "accepts an ObjectId for the authenticated company / acepta un ObjectId para la empresa autenticada",
      async () => {
        const companyId =
          new Types.ObjectId();

        const query =
          createFindQueryMock({
            result:
              [],
          });

        const findSpy =
          vi
            .spyOn(
              Workspace,
              "find",
            )
            .mockReturnValue(
              query,
            );

        const result =
          await listWorkspaces({
            companyId,
          });

        expect(
          result,
        ).toEqual(
          [],
        );

        expect(
          findSpy,
        ).toHaveBeenCalledWith({
          companyId,

          isDeleted:
            false,
        });
      },
    );

    /*
     * Impide consultar Workspaces sin
     * una empresa autenticada válida.
     *
     * Prevents listing Workspaces without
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

        const findSpy =
          vi.spyOn(
            Workspace,
            "find",
          );

        for (
          const companyId
          of invalidCompanyIds
        ) {
          const error =
            await captureAsyncError(
              () =>
                listWorkspaces({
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
              "A company membership is required to list Workspaces.",

            statusCode:
              403,

            code:
              "COMPANY_MEMBERSHIP_REQUIRED",
          });
        }

        expect(
          findSpy,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Un listado válido puede no contener
     * ningún Workspace activo.
     *
     * A valid listing may contain
     * no active Workspaces.
     */
    it(
      "returns an empty list when the company has no active Workspaces / devuelve una lista vacía cuando la empresa no tiene Workspaces activos",
      async () => {
        const query =
          createFindQueryMock({
            result:
              [],
          });

        vi
          .spyOn(
            Workspace,
            "find",
          )
          .mockReturnValue(
            query,
          );

        const result =
          await listWorkspaces({
            companyId:
              new Types.ObjectId()
                .toString(),
          });

        expect(
          result,
        ).toEqual(
          [],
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
          createFindQueryMock({
            error:
              databaseError,
          });

        vi
          .spyOn(
            Workspace,
            "find",
          )
          .mockReturnValue(
            query,
          );

        await expect(
          listWorkspaces({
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