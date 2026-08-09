import express from "express";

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
 * Simula los controladores para probar únicamente
 * la configuración y middlewares del router.
 *
 * Mocks the controllers to test only
 * the router configuration and middleware.
 */
vi.mock(
  "../../src/modules/projects/project.controller.js",
  () => ({
    createProjectController:
      vi.fn(
        (
          requestObject,
          response,
        ) =>
          response
            .status(201)
            .json({
              status:
                "success",

              data: {
                body:
                  requestObject.body,

                auth:
                  requestObject.auth,
              },
            }),
      ),

    listProjectsController:
      vi.fn(
        (
          requestObject,
          response,
        ) =>
          response
            .status(200)
            .json({
              status:
                "success",

              data: {
                auth:
                  requestObject.auth,
              },
            }),
      ),

    getProjectByIdController:
      vi.fn(
        (
          requestObject,
          response,
        ) =>
          response
            .status(200)
            .json({
              status:
                "success",

              data: {
                params:
                  requestObject.params,

                auth:
                  requestObject.auth,
              },
            }),
      ),

    updateProjectController:
      vi.fn(
        (
          requestObject,
          response,
        ) =>
          response
            .status(200)
            .json({
              status:
                "success",

              data: {
                params:
                  requestObject.params,

                body:
                  requestObject.body,

                auth:
                  requestObject.auth,
              },
            }),
      ),
  }),
);

import {
  createProjectController,
  getProjectByIdController,
  listProjectsController,
  updateProjectController,
} from "../../src/modules/projects/project.controller.js";

import projectRouter from "../../src/modules/projects/project.routes.js";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";

import {
  createAccessToken,
} from "../../src/modules/auth/token.service.js";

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
 * geográfica válido.
 *
 * Creates a valid geographic
 * reference system.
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
 * Crea una aplicación Express aislada
 * para probar el router de Projects.
 *
 * Creates an isolated Express application
 * for testing the Project router.
 */
function createTestApp() {
  const app =
    express();

  app.use(
    express.json(),
  );

  app.use(
    "/api/projects",
    projectRouter,
  );

  app.use(
    errorHandler,
  );

  return app;
}

/*
 * Crea un Access Token para un usuario
 * autenticado con el rol indicado.
 *
 * Creates an Access Token for an authenticated
 * user with the specified role.
 */
function createTokenForRole(
  role,
) {
  return createAccessToken({
    userId:
      createObjectIdString(),

    role,

    companyId:
      createObjectIdString(),
  });
}

/*
 * Pruebas de la ruta utilizada
 * para crear Projects.
 *
 * Tests for the route used
 * to create Projects.
 */
describe(
  "POST /api/projects / Crear Project",
  () => {
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba que owner pueda crear
     * y que validateBody transforme el body.
     *
     * Checks that owner may create
     * and validateBody transforms the body.
     */
    it(
      "allows an owner and transforms the request body / permite un owner y transforma el cuerpo",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/projects",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send(
              createValidPayload({
                name:
                  "  Talara 2026  ",

                geographicReferenceSystem:
                  createValidGeographicReferenceSystem({
                    geodeticSystem:
                      "  Flat Earth  ",

                    geodeticDatum:
                      "  WGS 1984  ",

                    mapZone:
                      "  17S  ",
                  }),
              }),
            );

        expect(
          response.statusCode,
        ).toBe(
          201,
        );

        expect(
          createProjectController,
        ).toHaveBeenCalledTimes(
          1,
        );

        const controllerRequest =
          createProjectController
            .mock
            .calls[0][0];

        /*
         * validateBody debe normalizar
         * los campos de texto.
         *
         * validateBody must normalize
         * text fields.
         */
        expect(
          controllerRequest.body,
        ).toEqual({
          name:
            "Talara 2026",

          geographicReferenceSystem: {
            geodeticSystem:
              "Flat Earth",

            geodeticDatum:
              "WGS 1984",

            mapZone:
              "17S",
          },
        });

        /*
         * authenticate debe crear request.auth.
         *
         * authenticate must create request.auth.
         */
        expect(
          controllerRequest.auth.role,
        ).toBe(
          USER_ROLES.OWNER,
        );

        expect(
          controllerRequest.auth.userId,
        ).toBeTypeOf(
          "string",
        );

        expect(
          controllerRequest.auth.companyId,
        ).toBeTypeOf(
          "string",
        );
      },
    );

    /*
     * Engineer también puede crear Projects.
     *
     * Engineer may also create Projects.
     */
    it(
      "allows an engineer to create a Project / permite a un engineer crear un Project",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.ENGINEER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          createProjectController,
        ).toHaveBeenCalledTimes(
          1,
        );

        const controllerRequest =
          createProjectController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.auth.role,
        ).toBe(
          USER_ROLES.ENGINEER,
        );
      },
    );

    /*
     * Viewer mantiene permisos
     * exclusivamente de lectura.
     *
     * Viewer keeps
     * read-only permissions.
     */
    it(
      "returns HTTP 403 for a viewer / devuelve HTTP 403 para un viewer",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.VIEWER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          createProjectController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Una solicitud sin token
     * debe ser rechazada.
     *
     * A request without a token
     * must be rejected.
     */
    it(
      "returns HTTP 401 when the access token is missing / devuelve HTTP 401 cuando falta el Access Token",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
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
          createProjectController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Datos inválidos deben ser rechazados
     * antes de llegar al controlador.
     *
     * Invalid data must be rejected
     * before reaching the controller.
     */
    it(
      "returns HTTP 422 for invalid Project data / devuelve HTTP 422 para datos inválidos de Project",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          createProjectController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * companyId no puede proceder
     * del body del cliente.
     *
     * companyId cannot come
     * from the client body.
     */
    it(
      "rejects companyId supplied in the request body / rechaza companyId enviado en el body",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
            });

        expect(
          response.statusCode,
        ).toBe(
          422,
        );

        expect(
          createProjectController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Campos geográficos desconocidos
     * también deben ser rechazados.
     *
     * Unknown geographic fields
     * must also be rejected.
     */
    it(
      "rejects unknown geographic fields / rechaza campos geográficos desconocidos",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .post(
              "/api/projects",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send(
              createValidPayload({
                geographicReferenceSystem: {
                  ...createValidGeographicReferenceSystem(),

                  latitude:
                    -4.57,
                },
              }),
            );

        expect(
          response.statusCode,
        ).toBe(
          422,
        );

        expect(
          createProjectController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);

/*
 * Pruebas de listado de Projects.
 *
 * Project listing route tests.
 */
describe(
  "GET /api/projects / Listar Projects",
  () => {
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    it(
      "allows an owner to list Projects / permite a un owner listar Projects",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          listProjectsController,
        ).toHaveBeenCalledTimes(
          1,
        );

        const controllerRequest =
          listProjectsController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.auth.role,
        ).toBe(
          USER_ROLES.OWNER,
        );

        expect(
          controllerRequest.auth.companyId,
        ).toBeTypeOf(
          "string",
        );
      },
    );

    it(
      "allows an engineer to list Projects / permite a un engineer listar Projects",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.ENGINEER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          listProjectsController,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );

    it(
      "allows a viewer to list Projects / permite a un viewer listar Projects",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.VIEWER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          listProjectsController,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );

    it(
      "returns HTTP 401 when listing without an Access Token / devuelve HTTP 401 al listar sin Access Token",
      async () => {
        const response =
          await request(
            createTestApp(),
          )
            .get(
              "/api/projects",
            );

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          listProjectsController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);

/*
 * Pruebas de recuperación
 * de Project mediante ID.
 *
 * Tests for retrieving
 * Project by ID.
 */
describe(
  "GET /api/projects/:projectId / Obtener Project por ID",
  () => {
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    it(
      "allows an owner to retrieve a Project by ID / permite a un owner recuperar un Project por ID",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          getProjectByIdController,
        ).toHaveBeenCalledTimes(
          1,
        );

        const controllerRequest =
          getProjectByIdController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.params,
        ).toEqual({
          projectId,
        });

        expect(
          controllerRequest.auth.role,
        ).toBe(
          USER_ROLES.OWNER,
        );
      },
    );

    it(
      "allows an engineer to retrieve a Project by ID / permite a un engineer recuperar un Project por ID",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.ENGINEER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          getProjectByIdController,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );

    it(
      "allows a viewer to retrieve a Project by ID / permite a un viewer recuperar un Project por ID",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.VIEWER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          getProjectByIdController,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );

    it(
      "returns HTTP 401 when retrieving without an Access Token / devuelve HTTP 401 al recuperar sin Access Token",
      async () => {
        const projectId =
          createObjectIdString();

        const response =
          await request(
            createTestApp(),
          )
            .get(
              `/api/projects/${projectId}`,
            );

        expect(
          response.statusCode,
        ).toBe(
          401,
        );

        expect(
          getProjectByIdController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);

/*
 * Pruebas de actualización
 * de Projects.
 *
 * Project update route tests.
 */
describe(
  "PATCH /api/projects/:projectId / Actualizar Project",
  () => {
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Owner puede actualizar
     * y validateBody limpia name.
     *
     * Owner may update
     * and validateBody trims name.
     */
    it(
      "allows an owner and transforms the update body / permite un owner y transforma el body",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
            });

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          updateProjectController,
        ).toHaveBeenCalledTimes(
          1,
        );

        const controllerRequest =
          updateProjectController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.body,
        ).toEqual({
          name:
            "Talara 2026 Updated",
        });

        expect(
          controllerRequest.params,
        ).toEqual({
          projectId,
        });

        expect(
          controllerRequest.auth.role,
        ).toBe(
          USER_ROLES.OWNER,
        );
      },
    );

    /*
     * Engineer también puede actualizar.
     *
     * Engineer may also update.
     */
    it(
      "allows an engineer to update a Project / permite a un engineer actualizar un Project",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.ENGINEER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          200,
        );

        expect(
          updateProjectController,
        ).toHaveBeenCalledTimes(
          1,
        );
      },
    );

    /*
     * Viewer no puede modificar Projects.
     *
     * Viewer cannot modify Projects.
     */
    it(
      "returns HTTP 403 for a viewer / devuelve HTTP 403 para un viewer",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.VIEWER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .patch(
              `/api/projects/${projectId}`,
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
          updateProjectController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * PATCH sin token debe producir 401.
     *
     * PATCH without token must produce 401.
     */
    it(
      "returns HTTP 401 when updating without an Access Token / devuelve HTTP 401 al actualizar sin Access Token",
      async () => {
        const projectId =
          createObjectIdString();

        const response =
          await request(
            createTestApp(),
          )
            .patch(
              `/api/projects/${projectId}`,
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
          updateProjectController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * PATCH vacío debe ser rechazado.
     *
     * Empty PATCH must be rejected.
     */
    it(
      "returns HTTP 422 for an empty update body / devuelve HTTP 422 para un body vacío",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .patch(
              `/api/projects/${projectId}`,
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
          updateProjectController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Campos backend-controlled
     * deben ser rechazados.
     *
     * Backend-controlled fields
     * must be rejected.
     */
    it(
      "rejects backend-controlled update fields / rechaza campos controlados por el backend",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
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

              companyId:
                createObjectIdString(),

              updatedBy:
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
          response.body,
        ).toMatchObject({
          status:
            "error",

          code:
            "VALIDATION_ERROR",
        });

        expect(
          updateProjectController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * geographicReferenceSystem debe enviarse
     * completo durante PATCH.
     *
     * geographicReferenceSystem must be
     * submitted completely during PATCH.
     */
    it(
      "rejects an incomplete geographic reference update / rechaza una actualización geográfica incompleta",
      async () => {
        const projectId =
          createObjectIdString();

        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .patch(
              `/api/projects/${projectId}`,
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              geographicReferenceSystem: {
                geodeticDatum:
                  "WGS 1984",
              },
            });

        expect(
          response.statusCode,
        ).toBe(
          422,
        );

        expect(
          updateProjectController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);