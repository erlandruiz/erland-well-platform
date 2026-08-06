import {
  Types,
} from "mongoose";

import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula el servicio para evitar escrituras
 * reales en MongoDB durante estas pruebas.
 *
 * Mocks the service to avoid real writes
 * to MongoDB during these tests.
 */
vi.mock(
  "../../src/modules/workspaces/workspace.service.js",
  () => ({
    createWorkspace:
      vi.fn(),
  }),
);

/*
 * Simula el servicio de listado para evitar
 * consultas reales a MongoDB en estas pruebas.
 *
 * Mocks the listing service to avoid
 * real MongoDB queries in these tests.
 */
vi.mock(
  "../../src/modules/workspaces/workspaceListing.service.js",
  () => ({
    listWorkspaces:
      vi.fn(),
  }),
);


/*
 * Simula el servicio de recuperación para evitar
 * consultas reales a MongoDB en estas pruebas.
 *
 * Mocks the retrieval service to avoid
 * real MongoDB queries in these tests.
 */
vi.mock(
  "../../src/modules/workspaces/workspaceRetrieval.service.js",
  () => ({
    getWorkspaceById:
      vi.fn(),
  }),
);


/*
 * Simula el servicio de actualización para evitar
 * consultas reales a MongoDB en estas pruebas.
 *
 * Mocks the update service to avoid
 * real MongoDB queries in these tests.
 */
vi.mock(
  "../../src/modules/workspaces/workspaceUpdate.service.js",
  () => ({
    updateWorkspace:
      vi.fn(),
  }),
);



import app from "../../src/app.js";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  createAccessToken,
} from "../../src/modules/auth/token.service.js";

import {
  WORKSPACE_CORE_VERSION,
  WORKSPACE_SCHEMA_VERSION,
  WORKSPACE_TRAJECTORY_DISPLAY_MODES,
  WORKSPACE_VIEWER_UNIT_SYSTEMS,
} from "../../src/modules/workspaces/workspace.constants.js";

import {
  createWorkspace,
} from "../../src/modules/workspaces/workspace.service.js";

import { listWorkspaces } from "../../src/modules/workspaces/workspaceListing.service.js";

import {
  getWorkspaceById,
} from "../../src/modules/workspaces/workspaceRetrieval.service.js";

import {
  updateWorkspace,
} from "../../src/modules/workspaces/workspaceUpdate.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";


/*
 * Genera un ObjectId válido
 * convertido a texto.
 *
 * Generates a valid ObjectId
 * converted to text.
 */
function createObjectIdString() {
  return new Types.ObjectId()
    .toString();
}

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
 * Crea una solicitud válida para
 * guardar un Workspace.
 *
 * Creates a valid request for
 * saving a Workspace.
 */
function createValidPayload(
  overrides = {},
) {
  return {
    name:
      "Talara ER-102",

    viewerState:
      createValidViewerState(),

    ...overrides,
  };
}

/*
 * Crea un Access Token para
 * una identidad autenticada.
 *
 * Creates an Access Token for
 * an authenticated identity.
 */
function createTokenForRole({
  role,
  userId = createObjectIdString(),
  companyId = createObjectIdString(),
}) {
  return createAccessToken({
    userId,
    role,
    companyId,
  });
}

/*
 * Crea la respuesta pública simulada
 * del servicio de Workspaces.
 *
 * Creates the mocked public response
 * from the Workspace service.
 */
function createPublicWorkspace({
  userId,
  companyId,
  name = "Talara ER-102",
  viewerState = createValidViewerState(),
}) {
  return {
    id:
      createObjectIdString(),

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

    viewerState,

    createdAt:
      new Date(
        "2026-08-03T02:00:00.000Z",
      ),

    updatedAt:
      new Date(
        "2026-08-03T02:00:00.000Z",
      ),
  };
}

/*
 * Pruebas de integración de la creación
 * de Workspaces mediante app.js.
 *
 * Integration tests for Workspace creation
 * through app.js.
 */
describe(
  "POST /api/workspaces integration / Integración de POST /api/workspaces",
  () => {
    /*
     * Limpia el historial de los mocks
     * antes de cada prueba.
     *
     * Clears mock history
     * before each test.
     */
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba el flujo completo de la aplicación
     * para un owner autenticado.
     *
     * Checks the complete application flow
     * for an authenticated owner.
     */
    it(
      "creates a normalized Workspace through the main application / crea un Workspace normalizado mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const normalizedViewerState =
          createValidViewerState({
            verticalSectionDirection:
              350,
          });

        const publicWorkspace =
          createPublicWorkspace({
            userId,

            companyId,

            name:
              "Talara ER-102",

            viewerState:
              normalizedViewerState,
          });

        createWorkspace.mockResolvedValue(
          publicWorkspace,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,

            userId,

            companyId,
          });

        const response =
          await request(app)
            .post(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send(
              createValidPayload({
                name:
                  "  Talara ER-102  ",

                viewerState:
                  createValidViewerState({
                    verticalSectionDirection:
                      "-10",
                  }),
              }),
            );

        expect(
          response.statusCode,
        ).toBe(
          201,
        );

        /*
         * validateBody debe limpiar el nombre
         * y normalizar la dirección antes
         * de ejecutar el servicio.
         *
         * validateBody must trim the name
         * and normalize the direction before
         * executing the service.
         */
        expect(
          createWorkspace,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          createWorkspace,
        ).toHaveBeenCalledWith({
          name:
            "Talara ER-102",

          viewerState:
            normalizedViewerState,

          companyId,

          createdBy:
            userId,
        });

        /*
         * Express convierte los objetos Date
         * de la respuesta a texto ISO.
         *
         * Express converts response Date objects
         * into ISO strings.
         */
        expect(
          response.body,
        ).toEqual({
          status:
            "success",

          data: {
            workspace: {
              ...publicWorkspace,

              createdAt:
                publicWorkspace
                  .createdAt
                  .toISOString(),

              updatedAt:
                publicWorkspace
                  .updatedAt
                  .toISOString(),
            },
          },
        });
      },
    );

    /*
     * Comprueba que un engineer autenticado
     * también pueda crear un Workspace.
     *
     * Checks that an authenticated engineer
     * can also create a Workspace.
     */
    it(
      "allows an engineer to create a Workspace through the main application / permite a un engineer crear un Workspace mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const publicWorkspace =
          createPublicWorkspace({
            userId,

            companyId,
          });

        createWorkspace.mockResolvedValue(
          publicWorkspace,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.ENGINEER,

            userId,

            companyId,
          });

        const response =
          await request(app)
            .post(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send(
              createValidPayload(),
            );

        expect(
          response.statusCode,
        ).toBe(
          201,
        );

        expect(
          createWorkspace,
        ).toHaveBeenCalledWith(
          expect.objectContaining({
            companyId,

            createdBy:
              userId,
          }),
        );
      },
    );

    /*
     * Comprueba que un viewer
     * no pueda crear Workspaces.
     *
     * Checks that a viewer
     * cannot create Workspaces.
     */
    it(
      "returns HTTP 403 for a viewer / devuelve HTTP 403 para un viewer",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.VIEWER,
          });

        const response =
          await request(app)
            .post(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send(
              createValidPayload(),
            );

        expect(
          response.statusCode,
        ).toBe(
          403,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "AUTHORIZATION_DENIED",

          message:
            "You do not have permission to access this resource.",
        });

        expect(
          createWorkspace,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una solicitud
     * sin Access Token sea rechazada.
     *
     * Checks that a request without
     * an Access Token is rejected.
     */
    it(
      "returns HTTP 401 without an Access Token / devuelve HTTP 401 sin un Access Token",
      async () => {
        const response =
          await request(app)
            .post(
              "/api/workspaces",
            )
            .send(
              createValidPayload(),
            );

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "AUTHENTICATION_REQUIRED",

          message:
            "A valid access token is required.",
        });

        expect(
          createWorkspace,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que validateBody rechace
     * datos técnicos inválidos.
     *
     * Checks that validateBody rejects
     * invalid technical data.
     */
    it(
      "returns HTTP 422 for invalid Workspace data / devuelve HTTP 422 para datos inválidos del Workspace",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .post(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send(
              createValidPayload({
                name:
                  "A",

                viewerState:
                  createValidViewerState({
                    plannedSurveys:
                      [],
                  }),
              }),
            );

        expect(
          response.statusCode,
        ).toBe(
          422,
        );

        expect(
          response.body.status,
        ).toBe(
          "error",
        );

        expect(
          createWorkspace,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el cliente no pueda
     * controlar companyId mediante el body.
     *
     * Checks that the client cannot control
     * companyId through the request body.
     */
    it(
      "rejects backend-controlled fields in the request body / rechaza campos controlados por el backend en el cuerpo de la solicitud",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .post(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              ...createValidPayload(),

              companyId:
                createObjectIdString(),

              createdBy:
                createObjectIdString(),

              schemaVersion:
                999,

              isDeleted:
                true,
            });

        expect(
          response.statusCode,
        ).toBe(
          422,
        );

        expect(
          createWorkspace,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los errores del servicio
     * sean procesados por errorHandler.
     *
     * Checks that service errors
     * are processed by errorHandler.
     */
    it(
      "returns a service error through the global error handler / devuelve un error del servicio mediante el manejador global de errores",
      async () => {
        createWorkspace.mockRejectedValue(
          new AppError({
            message:
              "The Workspace could not be saved.",

            statusCode:
              409,

            code:
              "WORKSPACE_SAVE_CONFLICT",
          }),
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .post(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send(
              createValidPayload(),
            );

        expect(
          response.statusCode,
        ).toBe(
          409,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "WORKSPACE_SAVE_CONFLICT",

          message:
            "The Workspace could not be saved.",
        });

        expect(
          createWorkspace,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );
  },
);

/*
 * Pruebas de integración del listado
 * de Workspaces mediante app.js.
 *
 * Integration tests for Workspace listing
 * through app.js.
 */
describe(
  "GET /api/workspaces integration / Integración de GET /api/workspaces",
  () => {
    /*
     * Limpia el historial de los mocks
     * antes de cada prueba.
     *
     * Clears mock history
     * before each test.
     */
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba el flujo completo del listado
     * para una empresa autenticada.
     *
     * Checks the complete listing flow
     * for an authenticated company.
     */
    it(
      "lists company Workspaces through the main application / lista los Workspaces de la empresa mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const workspaces = [
          createPublicWorkspace({
            userId,

            companyId,

            name:
              "Talara ER-102",
          }),

          createPublicWorkspace({
            userId,

            companyId,

            name:
              "Piura ER-205",
          }),
        ];

        listWorkspaces.mockResolvedValue(
          workspaces,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,

            userId,

            companyId,
          });

        const response =
          await request(app)
            .get(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        /*
         * companyId debe proceder del Access Token
         * y llegar correctamente al servicio.
         *
         * companyId must come from the Access Token
         * and reach the service correctly.
         */
        expect(
          listWorkspaces,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          listWorkspaces,
        ).toHaveBeenCalledWith({
          companyId,
        });

        /*
         * Express convierte las fechas
         * de los Workspaces a texto ISO.
         *
         * Express converts Workspace dates
         * into ISO strings.
         */
        expect(
          response.body,
        ).toEqual({
          status:
            "success",

          data: {
            workspaces:
              workspaces.map(
                (
                  workspace,
                ) => ({
                  ...workspace,

                  createdAt:
                    workspace
                      .createdAt
                      .toISOString(),

                  updatedAt:
                    workspace
                      .updatedAt
                      .toISOString(),
                }),
              ),
          },
        });
      },
    );

    /*
     * Comprueba que un engineer también
     * pueda listar Workspaces.
     *
     * Checks that an engineer can also
     * list Workspaces.
     */
    it(
      "allows an engineer to list Workspaces through the main application / permite a un engineer listar Workspaces mediante la aplicación principal",
      async () => {
        const companyId =
          createObjectIdString();

        listWorkspaces.mockResolvedValue(
          [],
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.ENGINEER,

            companyId,
          });

        const response =
          await request(app)
            .get(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "success",

          data: {
            workspaces:
              [],
          },
        });

        expect(
          listWorkspaces,
        ).toHaveBeenCalledWith({
          companyId,
        });
      },
    );

    /*
     * Comprueba que un viewer tenga
     * acceso de solo lectura.
     *
     * Checks that a viewer has
     * read-only access.
     */
    it(
      "allows a viewer to list Workspaces through the main application / permite a un viewer listar Workspaces mediante la aplicación principal",
      async () => {
        const companyId =
          createObjectIdString();

        listWorkspaces.mockResolvedValue(
          [],
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.VIEWER,

            companyId,
          });

        const response =
          await request(app)
            .get(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          listWorkspaces,
        ).toHaveBeenCalledWith({
          companyId,
        });
      },
    );

    /*
     * Comprueba que una solicitud sin
     * Access Token sea rechazada.
     *
     * Checks that a request without
     * an Access Token is rejected.
     */
    it(
      "returns HTTP 401 when listing without an Access Token / devuelve HTTP 401 al listar sin un Access Token",
      async () => {
        const response =
          await request(app)
            .get(
              "/api/workspaces",
            );

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "AUTHENTICATION_REQUIRED",

          message:
            "A valid access token is required.",
        });

        expect(
          listWorkspaces,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los errores del servicio
     * sean procesados por errorHandler.
     *
     * Checks that service errors
     * are processed by errorHandler.
     */
    it(
      "returns a listing error through the global error handler / devuelve un error de listado mediante el manejador global de errores",
      async () => {
        listWorkspaces.mockRejectedValue(
          new AppError({
            message:
              "The Workspaces could not be listed.",

            statusCode:
              503,

            code:
              "WORKSPACE_LIST_UNAVAILABLE",
          }),
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .get(
              "/api/workspaces",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          503,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "WORKSPACE_LIST_UNAVAILABLE",

          message:
            "The Workspaces could not be listed.",
        });

        expect(
          listWorkspaces,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );
  },
);

/*
 * Pruebas de integración para recuperar
 * un Workspace mediante app.js.
 *
 * Integration tests for retrieving
 * a Workspace through app.js.
 */
describe(
  "GET /api/workspaces/:workspaceId integration / Integración de GET /api/workspaces/:workspaceId",
  () => {
    /*
     * Limpia el historial de los mocks
     * antes de cada prueba.
     *
     * Clears mock history
     * before every test.
     */
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba el flujo completo de recuperación
     * para un owner autenticado.
     *
     * Checks the complete retrieval flow
     * for an authenticated owner.
     */
    it(
      "retrieves a Workspace through the main application / recupera un Workspace mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const workspaceId =
          createObjectIdString();

        const workspace =
          createPublicWorkspace({
            userId,

            companyId,

            name:
              "Talara ER-102",
          });

        /*
         * Ajusta el identificador simulado para
         * que coincida con el parámetro solicitado.
         *
         * Adjusts the mocked identifier to match
         * the requested route parameter.
         */
        workspace.id =
          workspaceId;

        getWorkspaceById.mockResolvedValue(
          workspace,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,

            userId,

            companyId,
          });

        const response =
          await request(app)
            .get(
              `/api/workspaces/${workspaceId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        /*
         * workspaceId debe proceder de la ruta
         * y companyId del Access Token.
         *
         * workspaceId must come from the route
         * and companyId from the Access Token.
         */
        expect(
          getWorkspaceById,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          getWorkspaceById,
        ).toHaveBeenCalledWith({
          workspaceId,

          companyId,
        });

        /*
         * Express convierte las fechas
         * del Workspace en texto ISO.
         *
         * Express converts Workspace dates
         * into ISO strings.
         */
        expect(
          response.body,
        ).toEqual({
          status:
            "success",

          data: {
            workspace: {
              ...workspace,

              createdAt:
                workspace
                  .createdAt
                  .toISOString(),

              updatedAt:
                workspace
                  .updatedAt
                  .toISOString(),
            },
          },
        });
      },
    );

    /*
     * Comprueba que un engineer pueda
     * recuperar un Workspace.
     *
     * Checks that an engineer can
     * retrieve a Workspace.
     */
    it(
      "allows an engineer to retrieve a Workspace through the main application / permite a un engineer recuperar un Workspace mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const workspaceId =
          createObjectIdString();

        const workspace =
          createPublicWorkspace({
            userId,

            companyId,

            name:
              "Piura ER-205",
          });

        workspace.id =
          workspaceId;

        getWorkspaceById.mockResolvedValue(
          workspace,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.ENGINEER,

            userId,

            companyId,
          });

        const response =
          await request(app)
            .get(
              `/api/workspaces/${workspaceId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          getWorkspaceById,
        ).toHaveBeenCalledWith({
          workspaceId,

          companyId,
        });

        expect(
          response.body
            .data
            .workspace
            .name,
        ).toBe(
          "Piura ER-205",
        );
      },
    );

    /*
     * Comprueba que un viewer tenga
     * acceso de solo lectura.
     *
     * Checks that a viewer has
     * read-only access.
     */
    it(
      "allows a viewer to retrieve a Workspace through the main application / permite a un viewer recuperar un Workspace mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const workspaceId =
          createObjectIdString();

        const workspace =
          createPublicWorkspace({
            userId,

            companyId,

            name:
              "Viewer ER-301",
          });

        workspace.id =
          workspaceId;

        getWorkspaceById.mockResolvedValue(
          workspace,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.VIEWER,

            userId,

            companyId,
          });

        const response =
          await request(app)
            .get(
              `/api/workspaces/${workspaceId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          getWorkspaceById,
        ).toHaveBeenCalledWith({
          workspaceId,

          companyId,
        });
      },
    );

    /*
     * Comprueba que una solicitud sin
     * Access Token sea rechazada.
     *
     * Checks that a request without
     * an Access Token is rejected.
     */
    it(
      "returns HTTP 401 when retrieving without an Access Token / devuelve HTTP 401 al recuperar sin un Access Token",
      async () => {
        const response =
          await request(app)
            .get(
              `/api/workspaces/${createObjectIdString()}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "AUTHENTICATION_REQUIRED",

          message:
            "A valid access token is required.",
        });

        expect(
          getWorkspaceById,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un Workspace no disponible
     * produzca HTTP 404 mediante errorHandler.
     *
     * Checks that an unavailable Workspace
     * produces HTTP 404 through errorHandler.
     */
    it(
      "returns HTTP 404 when the Workspace is unavailable / devuelve HTTP 404 cuando el Workspace no está disponible",
      async () => {
        const workspaceId =
          createObjectIdString();

        getWorkspaceById.mockRejectedValue(
          new AppError({
            message:
              "The Workspace was not found.",

            statusCode:
              404,

            code:
              "WORKSPACE_NOT_FOUND",
          }),
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .get(
              `/api/workspaces/${workspaceId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          404,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "WORKSPACE_NOT_FOUND",

          message:
            "The Workspace was not found.",
        });

        expect(
          getWorkspaceById,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );
  },
);

/*
 * Pruebas de integración para actualizar
 * un Workspace mediante app.js.
 *
 * Integration tests for updating
 * a Workspace through app.js.
 */
describe(
  "PATCH /api/workspaces/:workspaceId integration / Integración de PATCH /api/workspaces/:workspaceId",
  () => {
    /*
     * Limpia el historial de los mocks
     * antes de cada prueba.
     *
     * Clears mock history
     * before every test.
     */
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba el flujo completo de actualización
     * para un owner autenticado.
     *
     * Checks the complete update flow
     * for an authenticated owner.
     */
    it(
      "updates a normalized Workspace through the main application / actualiza un Workspace normalizado mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const workspaceId =
          createObjectIdString();

        const viewerState =
          createValidViewerState({
            verticalSectionDirection:
              350,
          });

        const workspace =
          createPublicWorkspace({
            userId,

            companyId,

            name:
              "Talara ER-102 Updated",
          });

        workspace.id =
          workspaceId;

        workspace.viewerState =
          viewerState;

        workspace.updatedBy =
          userId;

        updateWorkspace.mockResolvedValue(
          workspace,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,

            userId,

            companyId,
          });

        const response =
          await request(app)
            .patch(
              `/api/workspaces/${workspaceId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "  Talara ER-102 Updated  ",

              viewerState:
                createValidViewerState({
                  verticalSectionDirection:
                    "-10",
                }),
            });

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        /*
         * validateBody debe limpiar el nombre
         * y normalizar la dirección antes
         * de llegar al servicio.
         *
         * validateBody must trim the name
         * and normalize the direction before
         * reaching the service.
         */
        expect(
          updateWorkspace,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          updateWorkspace,
        ).toHaveBeenCalledWith({
          workspaceId,

          companyId,

          updatedBy:
            userId,

          updates: {
            name:
              "Talara ER-102 Updated",

            viewerState,
          },
        });

        expect(
          response.body,
        ).toEqual({
          status:
            "success",

          data: {
            workspace: {
              ...workspace,

              createdAt:
                workspace
                  .createdAt
                  .toISOString(),

              updatedAt:
                workspace
                  .updatedAt
                  .toISOString(),
            },
          },
        });
      },
    );

    /*
     * Comprueba que un engineer también
     * pueda guardar cambios.
     *
     * Checks that an engineer can also
     * save changes.
     */
    it(
      "allows an engineer to update a Workspace through the main application / permite a un engineer actualizar un Workspace mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const workspaceId =
          createObjectIdString();

        const workspace =
          createPublicWorkspace({
            userId,

            companyId,

            name:
              "Piura ER-205 Updated",
          });

        workspace.id =
          workspaceId;

        workspace.updatedBy =
          userId;

        updateWorkspace.mockResolvedValue(
          workspace,
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.ENGINEER,

            userId,

            companyId,
          });

        const response =
          await request(app)
            .patch(
              `/api/workspaces/${workspaceId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "Piura ER-205 Updated",
            });

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          updateWorkspace,
        ).toHaveBeenCalledWith({
          workspaceId,

          companyId,

          updatedBy:
            userId,

          updates: {
            name:
              "Piura ER-205 Updated",
          },
        });
      },
    );

    /*
     * Comprueba que un viewer mantenga
     * acceso exclusivamente de lectura.
     *
     * Checks that a viewer keeps
     * read-only access.
     */
    it(
      "returns HTTP 403 when a viewer attempts to update / devuelve HTTP 403 cuando un viewer intenta actualizar",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.VIEWER,
          });

        const response =
          await request(app)
            .patch(
              `/api/workspaces/${createObjectIdString()}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "Unauthorized Update",
            });

        expect(
          response.statusCode,
        ).toBe(
          403,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "AUTHORIZATION_DENIED",

          message:
            "You do not have permission to access this resource.",
        });

        expect(
          updateWorkspace,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una solicitud sin
     * Access Token sea rechazada.
     *
     * Checks that a request without
     * an Access Token is rejected.
     */
    it(
      "returns HTTP 401 when updating without an Access Token / devuelve HTTP 401 al actualizar sin un Access Token",
      async () => {
        const response =
          await request(app)
            .patch(
              `/api/workspaces/${createObjectIdString()}`,
            )
            .send({
              name:
                "Talara ER-102 Updated",
            });

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "AUTHENTICATION_REQUIRED",

          message:
            "A valid access token is required.",
        });

        expect(
          updateWorkspace,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un cuerpo vacío
     * sea rechazado por validateBody().
     *
     * Checks that an empty body
     * is rejected by validateBody().
     */
    it(
      "returns HTTP 422 for an empty update body / devuelve HTTP 422 para un cuerpo de actualización vacío",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .patch(
              `/api/workspaces/${createObjectIdString()}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send(
              {},
            );

        expect(
          response.statusCode,
        ).toBe(
          422,
        );

        expect(
          response.body,
        ).toMatchObject({
          status:
            "error",

          code:
            "VALIDATION_ERROR",

          message:
            "The request body contains invalid data.",
        });

        expect(
          updateWorkspace,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que un Workspace no disponible
     * produzca HTTP 404 mediante errorHandler.
     *
     * Checks that an unavailable Workspace
     * produces HTTP 404 through errorHandler.
     */
    it(
      "returns HTTP 404 when the Workspace cannot be updated / devuelve HTTP 404 cuando el Workspace no puede actualizarse",
      async () => {
        const workspaceId =
          createObjectIdString();

        updateWorkspace.mockRejectedValue(
          new AppError({
            message:
              "The Workspace was not found.",

            statusCode:
              404,

            code:
              "WORKSPACE_NOT_FOUND",
          }),
        );

        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .patch(
              `/api/workspaces/${workspaceId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "Talara ER-102 Updated",
            });

        expect(
          response.statusCode,
        ).toBe(
          404,
        );

        expect(
          response.body,
        ).toEqual({
          status:
            "error",

          code:
            "WORKSPACE_NOT_FOUND",

          message:
            "The Workspace was not found.",
        });

        expect(
          updateWorkspace,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );
  },
);