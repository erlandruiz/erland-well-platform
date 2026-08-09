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
 * Simula los servicios de Project para evitar
 * operaciones reales contra MongoDB.
 *
 * Mocks the Project services to avoid
 * real MongoDB operations.
 */
vi.mock(
  "../../src/modules/projects/project.service.js",
  () => ({
    createProject:
      vi.fn(),

    listProjects:
      vi.fn(),

    getProjectById:
      vi.fn(),

    updateProject:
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
  PROJECT_SCHEMA_VERSION,
} from "../../src/modules/projects/project.constants.js";

import {
  createProject,
  getProjectById,
  listProjects,
  updateProject,
} from "../../src/modules/projects/project.service.js";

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
 * Crea un sistema de referencia
 * geográfica válido reutilizable.
 *
 * Creates a reusable valid
 * geographic reference system.
 */
function createValidGeographicReferenceSystem(
  overrides = {},
) {
  return {
    geodeticSystem:
      "Flat Earth",

    geodeticDatum:
      "WGS 1984",

    mapZone:
      "17S",

    ...overrides,
  };
}

/*
 * Crea una solicitud válida
 * para guardar un Project.
 *
 * Creates a valid request
 * for saving a Project.
 */
function createValidPayload(
  overrides = {},
) {
  return {
    name:
      "Talara 2026",

    geographicReferenceSystem:
      createValidGeographicReferenceSystem(),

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
  userId =
    createObjectIdString(),
  companyId =
    createObjectIdString(),
}) {
  return createAccessToken({
    userId,

    role,

    companyId,
  });
}

/*
 * Crea la representación pública simulada
 * de un Project.
 *
 * Creates the mocked public
 * Project representation.
 */
function createPublicProject({
  userId,
  companyId,
  name =
    "Talara 2026",
  geographicReferenceSystem =
    createValidGeographicReferenceSystem(),
}) {
  return {
    id:
      createObjectIdString(),

    name,

    companyId,

    geographicReferenceSystem,

    createdBy:
      userId,

    updatedBy:
      userId,

    schemaVersion:
      PROJECT_SCHEMA_VERSION,

    createdAt:
      new Date(
        "2026-08-08T20:00:00.000Z",
      ),

    updatedAt:
      new Date(
        "2026-08-08T20:00:00.000Z",
      ),
  };
}

/*
 * Pruebas de integración de creación
 * de Projects mediante app.js.
 *
 * Integration tests for Project creation
 * through app.js.
 */
describe(
  "POST /api/projects integration / Integración de POST /api/projects",
  () => {
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba el flujo completo
     * para un owner autenticado.
     *
     * Checks the complete flow
     * for an authenticated owner.
     */
    it(
      "creates a normalized Project through the main application / crea un Project normalizado mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const geographicReferenceSystem = {
          geodeticSystem:
            "Flat Earth",

          geodeticDatum:
            "WGS 1984",

          mapZone:
            "17S",
        };

        const publicProject =
          createPublicProject({
            userId,

            companyId,

            name:
              "Talara 2026",

            geographicReferenceSystem,
          });

        createProject
          .mockResolvedValue(
            publicProject,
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
              "/api/projects",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "  Talara 2026  ",

              geographicReferenceSystem: {
                geodeticSystem:
                  "  Flat Earth  ",

                geodeticDatum:
                  "  WGS 1984  ",

                mapZone:
                  "  17S  ",
              },
            });

        expect(
          response.statusCode,
        ).toBe(
          201,
        );

        /*
         * validateBody debe normalizar
         * los datos antes del servicio.
         *
         * validateBody must normalize
         * data before the service.
         */
        expect(
          createProject,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          createProject,
        ).toHaveBeenCalledWith({
          name:
            "Talara 2026",

          geographicReferenceSystem,

          companyId,

          createdBy:
            userId,
        });

        /*
         * Express convierte Date
         * a texto ISO en JSON.
         *
         * Express converts Date
         * to ISO text in JSON.
         */
        expect(
          response.body,
        ).toEqual({
          status:
            "success",

          data: {
            project: {
              ...publicProject,

              createdAt:
                publicProject
                  .createdAt
                  .toISOString(),

              updatedAt:
                publicProject
                  .updatedAt
                  .toISOString(),
            },
          },
        });
      },
    );

    /*
     * Engineer también puede crear.
     *
     * Engineer may also create.
     */
    it(
      "allows an engineer to create a Project through the main application / permite a un engineer crear un Project mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const publicProject =
          createPublicProject({
            userId,

            companyId,
          });

        createProject
          .mockResolvedValue(
            publicProject,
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
              "/api/projects",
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
          createProject,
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
     * Viewer no puede crear Projects.
     *
     * Viewer cannot create Projects.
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
              "/api/projects",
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
          createProject,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * POST sin Access Token
     * debe producir HTTP 401.
     *
     * POST without an Access Token
     * must produce HTTP 401.
     */
    it(
      "returns HTTP 401 without an Access Token / devuelve HTTP 401 sin Access Token",
      async () => {
        const response =
          await request(app)
            .post(
              "/api/projects",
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
          createProject,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * validateBody debe rechazar
     * datos inválidos.
     *
     * validateBody must reject
     * invalid data.
     */
    it(
      "returns HTTP 422 for invalid Project data / devuelve HTTP 422 para datos inválidos de Project",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .post(
              "/api/projects",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "A",

              geographicReferenceSystem: {
                geodeticSystem:
                  "",

                geodeticDatum:
                  "",
              },
            });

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
          createProject,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * El cliente no puede controlar
     * campos administrados por backend.
     *
     * The client cannot control
     * backend-managed fields.
     */
    it(
      "rejects backend-controlled fields in the request body / rechaza campos controlados por backend en el body",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .post(
              "/api/projects",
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
          createProject,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Los errores de servicio deben pasar
     * por errorHandler global.
     *
     * Service errors must pass through
     * the global errorHandler.
     */
    it(
      "returns a service error through the global error handler / devuelve un error del servicio mediante el manejador global",
      async () => {
        createProject
          .mockRejectedValue(
            new AppError({
              message:
                "The Project could not be saved.",

              statusCode:
                409,

              code:
                "PROJECT_SAVE_CONFLICT",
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
              "/api/projects",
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
            "PROJECT_SAVE_CONFLICT",

          message:
            "The Project could not be saved.",
        });

        expect(
          createProject,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );
  },
);

/*
 * Pruebas de integración
 * del listado de Projects.
 *
 * Integration tests
 * for Project listing.
 */
describe(
  "GET /api/projects integration / Integración de GET /api/projects",
  () => {
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    it(
      "lists company Projects through the main application / lista Projects mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const projects = [
          createPublicProject({
            userId,

            companyId,

            name:
              "Talara 2026",
          }),

          createPublicProject({
            userId,

            companyId,

            name:
              "Lobitos 2026",
          }),
        ];

        listProjects
          .mockResolvedValue(
            projects,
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
              "/api/projects",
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
          listProjects,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          listProjects,
        ).toHaveBeenCalledWith({
          companyId,
        });

        expect(
          response.body,
        ).toEqual({
          status:
            "success",

          data: {
            projects:
              projects.map(
                (
                  project,
                ) => ({
                  ...project,

                  createdAt:
                    project
                      .createdAt
                      .toISOString(),

                  updatedAt:
                    project
                      .updatedAt
                      .toISOString(),
                }),
              ),
          },
        });
      },
    );

    it(
      "allows an engineer to list Projects / permite a un engineer listar Projects",
      async () => {
        const companyId =
          createObjectIdString();

        listProjects
          .mockResolvedValue(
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
              "/api/projects",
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
          listProjects,
        ).toHaveBeenCalledWith({
          companyId,
        });
      },
    );

    it(
      "allows a viewer to list Projects / permite a un viewer listar Projects",
      async () => {
        const companyId =
          createObjectIdString();

        listProjects
          .mockResolvedValue(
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
              "/api/projects",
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
          listProjects,
        ).toHaveBeenCalledWith({
          companyId,
        });
      },
    );

    it(
      "returns HTTP 401 when listing without an Access Token / devuelve HTTP 401 al listar sin Access Token",
      async () => {
        const response =
          await request(app)
            .get(
              "/api/projects",
            );

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          listProjects,
        ).not.toHaveBeenCalled();
      },
    );

    it(
      "returns a listing error through the global error handler / devuelve error de listado mediante el manejador global",
      async () => {
        listProjects
          .mockRejectedValue(
            new AppError({
              message:
                "The Projects could not be listed.",

              statusCode:
                503,

              code:
                "PROJECT_LIST_UNAVAILABLE",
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
              "/api/projects",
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
            "PROJECT_LIST_UNAVAILABLE",

          message:
            "The Projects could not be listed.",
        });
      },
    );
  },
);

/*
 * Pruebas de integración
 * para recuperar Project por ID.
 *
 * Integration tests
 * for retrieving Project by ID.
 */
describe(
  "GET /api/projects/:projectId integration / Integración de GET /api/projects/:projectId",
  () => {
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    it(
      "retrieves a Project through the main application / recupera un Project mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const projectId =
          createObjectIdString();

        const project =
          createPublicProject({
            userId,

            companyId,
          });

        project.id =
          projectId;

        getProjectById
          .mockResolvedValue(
            project,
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
              `/api/projects/${projectId}`,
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
          getProjectById,
        ).toHaveBeenCalledWith({
          projectId,

          companyId,
        });

        expect(
          response.body.data.project.id,
        ).toBe(
          projectId,
        );
      },
    );

    it(
      "allows an engineer to retrieve a Project / permite a un engineer recuperar un Project",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const projectId =
          createObjectIdString();

        const project =
          createPublicProject({
            userId,

            companyId,
          });

        project.id =
          projectId;

        getProjectById
          .mockResolvedValue(
            project,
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
              `/api/projects/${projectId}`,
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
          getProjectById,
        ).toHaveBeenCalledWith({
          projectId,

          companyId,
        });
      },
    );

    it(
      "allows a viewer to retrieve a Project / permite a un viewer recuperar un Project",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const projectId =
          createObjectIdString();

        const project =
          createPublicProject({
            userId,

            companyId,
          });

        project.id =
          projectId;

        getProjectById
          .mockResolvedValue(
            project,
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
              `/api/projects/${projectId}`,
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
          getProjectById,
        ).toHaveBeenCalledWith({
          projectId,

          companyId,
        });
      },
    );

    it(
      "returns HTTP 401 when retrieving without an Access Token / devuelve HTTP 401 al recuperar sin Access Token",
      async () => {
        const response =
          await request(app)
            .get(
              `/api/projects/${createObjectIdString()}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          getProjectById,
        ).not.toHaveBeenCalled();
      },
    );

    it(
      "returns HTTP 404 when the Project is unavailable / devuelve HTTP 404 cuando el Project no está disponible",
      async () => {
        const projectId =
          createObjectIdString();

        getProjectById
          .mockRejectedValue(
            new AppError({
              message:
                "The Project was not found.",

              statusCode:
                404,

              code:
                "PROJECT_NOT_FOUND",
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
              `/api/projects/${projectId}`,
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
            "PROJECT_NOT_FOUND",

          message:
            "The Project was not found.",
        });
      },
    );
  },
);

/*
 * Pruebas de integración
 * para actualizar Projects.
 *
 * Integration tests
 * for updating Projects.
 */
describe(
  "PATCH /api/projects/:projectId integration / Integración de PATCH /api/projects/:projectId",
  () => {
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    it(
      "updates a normalized Project through the main application / actualiza un Project normalizado mediante la aplicación principal",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const projectId =
          createObjectIdString();

        const geographicReferenceSystem =
          createValidGeographicReferenceSystem();

        const project =
          createPublicProject({
            userId,

            companyId,

            name:
              "Talara 2026 Updated",

            geographicReferenceSystem,
          });

        project.id =
          projectId;

        updateProject
          .mockResolvedValue(
            project,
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
              `/api/projects/${projectId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "  Talara 2026 Updated  ",

              geographicReferenceSystem: {
                geodeticSystem:
                  "  Flat Earth  ",

                geodeticDatum:
                  "  WGS 1984  ",

                mapZone:
                  "  17S  ",
              },
            });

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          updateProject,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          updateProject,
        ).toHaveBeenCalledWith({
          projectId,

          companyId,

          updatedBy:
            userId,

          updates: {
            name:
              "Talara 2026 Updated",

            geographicReferenceSystem,
          },
        });
      },
    );

    it(
      "allows an engineer to update a Project / permite a un engineer actualizar un Project",
      async () => {
        const userId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const projectId =
          createObjectIdString();

        const project =
          createPublicProject({
            userId,

            companyId,

            name:
              "Lobitos Updated",
          });

        project.id =
          projectId;

        updateProject
          .mockResolvedValue(
            project,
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
              `/api/projects/${projectId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "Lobitos Updated",
            });

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          updateProject,
        ).toHaveBeenCalledWith({
          projectId,

          companyId,

          updatedBy:
            userId,

          updates: {
            name:
              "Lobitos Updated",
          },
        });
      },
    );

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
              `/api/projects/${createObjectIdString()}`,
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
          updateProject,
        ).not.toHaveBeenCalled();
      },
    );

    it(
      "returns HTTP 401 when updating without an Access Token / devuelve HTTP 401 al actualizar sin Access Token",
      async () => {
        const response =
          await request(app)
            .patch(
              `/api/projects/${createObjectIdString()}`,
            )
            .send({
              name:
                "Talara Updated",
            });

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          updateProject,
        ).not.toHaveBeenCalled();
      },
    );

    it(
      "returns HTTP 422 for an empty update body / devuelve HTTP 422 para un body vacío",
      async () => {
        const accessToken =
          createTokenForRole({
            role:
              USER_ROLES.OWNER,
          });

        const response =
          await request(app)
            .patch(
              `/api/projects/${createObjectIdString()}`,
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
          updateProject,
        ).not.toHaveBeenCalled();
      },
    );

    it(
      "returns HTTP 404 when the Project cannot be updated / devuelve HTTP 404 cuando el Project no puede actualizarse",
      async () => {
        const projectId =
          createObjectIdString();

        updateProject
          .mockRejectedValue(
            new AppError({
              message:
                "The Project was not found.",

              statusCode:
                404,

              code:
                "PROJECT_NOT_FOUND",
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
              `/api/projects/${projectId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "Talara Updated",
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
            "PROJECT_NOT_FOUND",

          message:
            "The Project was not found.",
        });

        expect(
          updateProject,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );
  },
);