import express from "express";
import { Types } from "mongoose";
import request from "supertest";

import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Simula los controladores para probar únicamente
 * la configuración y los middlewares del router.
 *
 * Mocks the controllers to test only
 * the router configuration and middleware.
 */
vi.mock("../../src/modules/workspaces/workspace.controller.js", () => ({
  createWorkspaceController: vi.fn((requestObject, response) =>
    response.status(201).json({
      status: "success",

      data: {
        body: requestObject.body,

        auth: requestObject.auth,
      },
    }),
  ),

  listWorkspacesController: vi.fn((requestObject, response) =>
    response.status(200).json({
      status: "success",

      data: {
        auth: requestObject.auth,
      },
    }),
  ),

  getWorkspaceByIdController: vi.fn((requestObject, response) =>
    response.status(200).json({
      status: "success",

      data: {
        params: requestObject.params,

        auth: requestObject.auth,
      },
    }),
  ),

  updateWorkspaceController: vi.fn((requestObject, response) =>
    response.status(200).json({
      status: "success",

      data: {
        params: requestObject.params,

        body: requestObject.body,

        auth: requestObject.auth,
      },
    }),
  ),
}));

import {
  createWorkspaceController,
  getWorkspaceByIdController,
  listWorkspacesController,
  updateWorkspaceController,
} from "../../src/modules/workspaces/workspace.controller.js";

import workspaceRouter from "../../src/modules/workspaces/workspace.routes.js";

import { errorHandler } from "../../src/middleware/error.middleware.js";

import { createAccessToken } from "../../src/modules/auth/token.service.js";

import {
  WORKSPACE_TRAJECTORY_DISPLAY_MODES,
  WORKSPACE_VIEWER_UNIT_SYSTEMS,
} from "../../src/modules/workspaces/workspace.constants.js";

import { USER_ROLES } from "../../src/modules/users/user.constants.js";

/*
 * Genera un ObjectId válido
 * convertido a texto.
 *
 * Generates a valid ObjectId
 * converted to text.
 */
function createObjectIdString() {
  return new Types.ObjectId().toString();
}

/*
 * Crea una estación válida reutilizable.
 *
 * Creates a reusable valid survey station.
 */
function createValidStation(overrides = {}) {
  return {
    md: 1000,

    inc: 10,

    azi: 90,

    dateTime: "2026-07-30T15:30:00",

    ...overrides,
  };
}

/*
 * Crea un estado válido del Viewer.
 *
 * Creates a valid Viewer state.
 */
function createValidViewerState(overrides = {}) {
  return {
    unitSystem: WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET,

    plannedSurveys: [
      createValidStation(),

      createValidStation({
        md: 1010,

        inc: 11,

        azi: 91,

        dateTime: "2026-07-30T15:31:00",
      }),
    ],

    actualSurveys: [
      createValidStation({
        dateTime: "2026-07-30T15:30:10",
      }),

      createValidStation({
        md: 1008,

        inc: 10.8,

        azi: 90.7,

        dateTime: "2026-07-30T15:31:10",
      }),
    ],

    verticalSectionDirection: 90,

    trajectoryDisplayMode: WORKSPACE_TRAJECTORY_DISPLAY_MODES.BOTH,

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
function createValidPayload(overrides = {}) {
  return {
    name: "Talara ER-102",

    viewerState: createValidViewerState(),

    ...overrides,
  };
}

/*
 * Crea una aplicación Express aislada
 * para probar el router de Workspaces.
 *
 * Creates an isolated Express application
 * for testing the Workspace router.
 */
function createTestApp() {
  const app = express();

  app.use(express.json());

  app.use("/api/workspaces", workspaceRouter);

  app.use(errorHandler);

  return app;
}

/*
 * Crea un Access Token para un usuario
 * autenticado con el rol indicado.
 *
 * Creates an Access Token for an authenticated
 * user with the specified role.
 */
function createTokenForRole(role) {
  return createAccessToken({
    userId: createObjectIdString(),

    role,

    companyId: createObjectIdString(),
  });
}

/*
 * Pruebas de la ruta utilizada
 * para crear Workspaces.
 *
 * Tests for the route used
 * to create Workspaces.
 */
describe("POST /api/workspaces / Crear Workspace", () => {
  /*
   * Limpia los mocks antes
   * de cada prueba.
   *
   * Clears mocks before
   * each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba que un owner autenticado
   * pueda crear un Workspace.
   *
   * Checks that an authenticated owner
   * can create a Workspace.
   */
  it("allows an owner and transforms the request body / permite un owner y transforma el cuerpo de la solicitud", async () => {
    const accessToken = createTokenForRole(USER_ROLES.OWNER);

    const response = await request(createTestApp())
      .post("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(
        createValidPayload({
          name: "  Talara ER-102  ",

          viewerState: createValidViewerState({
            verticalSectionDirection: "-10",
          }),
        }),
      );

    expect(response.statusCode).toBe(201);

    expect(createWorkspaceController).toHaveBeenCalledTimes(1);

    const controllerRequest = createWorkspaceController.mock.calls[0][0];

    /*
     * validateBody debe limpiar el nombre
     * y normalizar la dirección.
     *
     * validateBody must trim the name
     * and normalize the direction.
     */
    expect(controllerRequest.body.name).toBe("Talara ER-102");

    expect(controllerRequest.body.viewerState.verticalSectionDirection).toBe(
      350,
    );

    /*
     * authenticate debe crear
     * request.auth desde el token.
     *
     * authenticate must create
     * request.auth from the token.
     */
    expect(controllerRequest.auth.role).toBe(USER_ROLES.OWNER);

    expect(controllerRequest.auth.userId).toBeTypeOf("string");

    expect(controllerRequest.auth.companyId).toBeTypeOf("string");
  });

  /*
   * Comprueba que un engineer autenticado
   * también pueda crear Workspaces.
   *
   * Checks that an authenticated engineer
   * can also create Workspaces.
   */
  it("allows an engineer to create a Workspace / permite a un engineer crear un Workspace", async () => {
    const accessToken = createTokenForRole(USER_ROLES.ENGINEER);

    const response = await request(createTestApp())
      .post("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(createValidPayload());

    expect(response.statusCode).toBe(201);

    expect(createWorkspaceController).toHaveBeenCalledTimes(1);

    const controllerRequest = createWorkspaceController.mock.calls[0][0];

    expect(controllerRequest.auth.role).toBe(USER_ROLES.ENGINEER);
  });

  /*
   * Comprueba que un viewer autenticado
   * no pueda crear Workspaces.
   *
   * Checks that an authenticated viewer
   * cannot create Workspaces.
   */
  it("returns HTTP 403 for a viewer / devuelve HTTP 403 para un viewer", async () => {
    const accessToken = createTokenForRole(USER_ROLES.VIEWER);

    const response = await request(createTestApp())
      .post("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(createValidPayload());

    expect(response.statusCode).toBe(403);

    expect(response.body).toEqual({
      status: "error",

      code: "AUTHORIZATION_DENIED",

      message: "You do not have permission to access this resource.",
    });

    expect(createWorkspaceController).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que una solicitud
   * sin Access Token sea rechazada.
   *
   * Checks that a request without
   * an Access Token is rejected.
   */
  it("returns HTTP 401 when the access token is missing / devuelve HTTP 401 cuando falta el Access Token", async () => {
    const response = await request(createTestApp())
      .post("/api/workspaces")
      .send(createValidPayload());

    expect(response.statusCode).toBe(401);

    expect(response.body).toEqual({
      status: "error",

      code: "AUTHENTICATION_REQUIRED",

      message: "A valid access token is required.",
    });

    expect(createWorkspaceController).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que los datos técnicos
   * inválidos sean rechazados.
   *
   * Checks that invalid technical
   * data is rejected.
   */
  it("returns HTTP 422 for invalid Workspace data / devuelve HTTP 422 para datos inválidos del Workspace", async () => {
    const accessToken = createTokenForRole(USER_ROLES.OWNER);

    const response = await request(createTestApp())
      .post("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(
        createValidPayload({
          name: "A",

          viewerState: createValidViewerState({
            plannedSurveys: [],
          }),
        }),
      );

    expect(response.statusCode).toBe(422);

    expect(createWorkspaceController).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que el cliente no pueda
   * enviar companyId manualmente.
   *
   * Checks that the client cannot
   * manually submit companyId.
   */
  it("rejects companyId supplied in the request body / rechaza companyId enviado en el cuerpo de la solicitud", async () => {
    const accessToken = createTokenForRole(USER_ROLES.OWNER);

    const response = await request(createTestApp())
      .post("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        ...createValidPayload(),

        companyId: createObjectIdString(),
      });

    expect(response.statusCode).toBe(422);

    expect(createWorkspaceController).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que el cliente no pueda enviar
   * resultados calculados por el Core.
   *
   * Checks that the client cannot submit
   * results calculated by the Core.
   */
  it("rejects calculated trajectory fields / rechaza campos calculados de trayectoria", async () => {
    const accessToken = createTokenForRole(USER_ROLES.ENGINEER);

    const response = await request(createTestApp())
      .post("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(
        createValidPayload({
          viewerState: createValidViewerState({
            plannedSurveys: [
              createValidStation({
                tvd: 995,

                north: 20,

                east: 15,

                dls: 1.2,

                verticalSection: 24,
              }),
            ],
          }),
        }),
      );

    expect(response.statusCode).toBe(422);

    expect(createWorkspaceController).not.toHaveBeenCalled();
  });
});

/*
 * Pruebas de la ruta utilizada
 * para listar Workspaces.
 *
 * Tests for the route used
 * to list Workspaces.
 */
describe("GET /api/workspaces / Listar Workspaces", () => {
  /*
   * Limpia los mocks antes
   * de cada prueba.
   *
   * Clears mocks before
   * each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba que un owner autenticado
   * pueda listar Workspaces.
   *
   * Checks that an authenticated owner
   * can list Workspaces.
   */
  it("allows an owner to list Workspaces / permite a un owner listar Workspaces", async () => {
    const accessToken = createTokenForRole(USER_ROLES.OWNER);

    const response = await request(createTestApp())
      .get("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    expect(listWorkspacesController).toHaveBeenCalledTimes(1);

    const controllerRequest = listWorkspacesController.mock.calls[0][0];

    expect(controllerRequest.auth.role).toBe(USER_ROLES.OWNER);

    expect(controllerRequest.auth.userId).toBeTypeOf("string");

    expect(controllerRequest.auth.companyId).toBeTypeOf("string");
  });

  /*
   * Comprueba que un engineer autenticado
   * pueda listar Workspaces.
   *
   * Checks that an authenticated engineer
   * can list Workspaces.
   */
  it("allows an engineer to list Workspaces / permite a un engineer listar Workspaces", async () => {
    const accessToken = createTokenForRole(USER_ROLES.ENGINEER);

    const response = await request(createTestApp())
      .get("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    expect(listWorkspacesController).toHaveBeenCalledTimes(1);

    const controllerRequest = listWorkspacesController.mock.calls[0][0];

    expect(controllerRequest.auth.role).toBe(USER_ROLES.ENGINEER);
  });

  /*
   * Comprueba que un viewer autenticado
   * pueda listar Workspaces.
   *
   * Checks that an authenticated viewer
   * can list Workspaces.
   */
  it("allows a viewer to list Workspaces / permite a un viewer listar Workspaces", async () => {
    const accessToken = createTokenForRole(USER_ROLES.VIEWER);

    const response = await request(createTestApp())
      .get("/api/workspaces")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    expect(listWorkspacesController).toHaveBeenCalledTimes(1);

    const controllerRequest = listWorkspacesController.mock.calls[0][0];

    expect(controllerRequest.auth.role).toBe(USER_ROLES.VIEWER);
  });

  /*
   * Comprueba que una solicitud sin
   * Access Token sea rechazada.
   *
   * Checks that a request without
   * an Access Token is rejected.
   */
  it("returns HTTP 401 when listing without an Access Token / devuelve HTTP 401 al listar sin un Access Token", async () => {
    const response = await request(createTestApp()).get("/api/workspaces");

    expect(response.statusCode).toBe(401);

    expect(response.body).toEqual({
      status: "error",

      code: "AUTHENTICATION_REQUIRED",

      message: "A valid access token is required.",
    });

    expect(listWorkspacesController).not.toHaveBeenCalled();
  });
});

/*
 * Pruebas de la ruta utilizada para recuperar
 * un Workspace mediante su identificador.
 *
 * Tests for the route used to retrieve
 * a Workspace by its identifier.
 */
describe("GET /api/workspaces/:workspaceId / Obtener Workspace por ID", () => {
  /*
   * Limpia los mocks antes
   * de cada prueba.
   *
   * Clears mocks before
   * each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba que un owner autenticado
   * pueda abrir un Workspace.
   *
   * Checks that an authenticated owner
   * can open a Workspace.
   */
  it("allows an owner to retrieve a Workspace by ID / permite a un owner recuperar un Workspace por ID", async () => {
    const workspaceId = "507f1f77bcf86cd799439013";

    const accessToken = createTokenForRole(USER_ROLES.OWNER);

    const response = await request(createTestApp())
      .get(`/api/workspaces/${workspaceId}`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    expect(getWorkspaceByIdController).toHaveBeenCalledTimes(1);

    const controllerRequest = getWorkspaceByIdController.mock.calls[0][0];

    expect(controllerRequest.params).toEqual({
      workspaceId,
    });

    expect(controllerRequest.auth.role).toBe(USER_ROLES.OWNER);

    expect(controllerRequest.auth.companyId).toBeTypeOf("string");
  });

  /*
   * Comprueba que un engineer autenticado
   * pueda abrir un Workspace.
   *
   * Checks that an authenticated engineer
   * can open a Workspace.
   */
  it("allows an engineer to retrieve a Workspace by ID / permite a un engineer recuperar un Workspace por ID", async () => {
    const workspaceId = "507f1f77bcf86cd799439013";

    const accessToken = createTokenForRole(USER_ROLES.ENGINEER);

    const response = await request(createTestApp())
      .get(`/api/workspaces/${workspaceId}`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    expect(getWorkspaceByIdController).toHaveBeenCalledTimes(1);

    const controllerRequest = getWorkspaceByIdController.mock.calls[0][0];

    expect(controllerRequest.params.workspaceId).toBe(workspaceId);

    expect(controllerRequest.auth.role).toBe(USER_ROLES.ENGINEER);
  });

  /*
   * Comprueba que un viewer autenticado
   * tenga acceso de lectura.
   *
   * Checks that an authenticated viewer
   * has read access.
   */
  it("allows a viewer to retrieve a Workspace by ID / permite a un viewer recuperar un Workspace por ID", async () => {
    const workspaceId = "507f1f77bcf86cd799439013";

    const accessToken = createTokenForRole(USER_ROLES.VIEWER);

    const response = await request(createTestApp())
      .get(`/api/workspaces/${workspaceId}`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);

    expect(getWorkspaceByIdController).toHaveBeenCalledTimes(1);

    const controllerRequest = getWorkspaceByIdController.mock.calls[0][0];

    expect(controllerRequest.params.workspaceId).toBe(workspaceId);

    expect(controllerRequest.auth.role).toBe(USER_ROLES.VIEWER);
  });

  /*
   * Comprueba que una solicitud sin
   * Access Token sea rechazada.
   *
   * Checks that a request without
   * an Access Token is rejected.
   */
  it("returns HTTP 401 when retrieving without an Access Token / devuelve HTTP 401 al recuperar sin un Access Token", async () => {
    const response = await request(createTestApp()).get(
      "/api/workspaces/507f1f77bcf86cd799439013",
    );

    expect(response.statusCode).toBe(401);

    expect(response.body).toEqual({
      status: "error",

      code: "AUTHENTICATION_REQUIRED",

      message: "A valid access token is required.",
    });

    expect(getWorkspaceByIdController).not.toHaveBeenCalled();
  });
});

/*
 * Pruebas de la ruta utilizada
 * para actualizar Workspaces.
 *
 * Tests for the route used
 * to update Workspaces.
 */
describe(
  "PATCH /api/workspaces/:workspaceId / Actualizar Workspace",
  () => {
    /*
     * Limpia los mocks antes
     * de cada prueba.
     *
     * Clears mocks before
     * each test.
     */
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba que un owner pueda actualizar
     * y que el cuerpo sea transformado.
     *
     * Checks that an owner can update
     * and that the body is transformed.
     */
    it(
      "allows an owner and transforms the update body / permite un owner y transforma el cuerpo de actualización",
      async () => {
        const workspaceId =
          "507f1f77bcf86cd799439013";

        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
            });

        expect(
          response.statusCode,
        ).toBe(
          200,
        );

        expect(
          updateWorkspaceController,
        ).toHaveBeenCalledTimes(
          1,
        );

        const controllerRequest =
          updateWorkspaceController
            .mock
            .calls[0][0];

        /*
         * validateBody debe limpiar el nombre
         * antes de llegar al controlador.
         *
         * validateBody must trim the name
         * before it reaches the controller.
         */
        expect(
          controllerRequest.body,
        ).toEqual({
          name:
            "Talara ER-102 Updated",
        });

        expect(
          controllerRequest.params,
        ).toEqual({
          workspaceId,
        });

        expect(
          controllerRequest.auth.role,
        ).toBe(
          USER_ROLES.OWNER,
        );
      },
    );

    /*
     * Comprueba que un engineer también
     * pueda actualizar Workspaces.
     *
     * Checks that an engineer can also
     * update Workspaces.
     */
    it(
      "allows an engineer to update a Workspace / permite a un engineer actualizar un Workspace",
      async () => {
        const workspaceId =
          "507f1f77bcf86cd799439013";

        const accessToken =
          createTokenForRole(
            USER_ROLES.ENGINEER,
          );

        const response =
          await request(
            createTestApp(),
          )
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
          updateWorkspaceController,
        ).toHaveBeenCalledTimes(
          1,
        );

        const controllerRequest =
          updateWorkspaceController
            .mock
            .calls[0][0];

        expect(
          controllerRequest.auth.role,
        ).toBe(
          USER_ROLES.ENGINEER,
        );

        expect(
          controllerRequest.params.workspaceId,
        ).toBe(
          workspaceId,
        );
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
            .patch(
              "/api/workspaces/507f1f77bcf86cd799439013",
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
          updateWorkspaceController,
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
          await request(
            createTestApp(),
          )
            .patch(
              "/api/workspaces/507f1f77bcf86cd799439013",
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
          updateWorkspaceController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * PATCH debe incluir por lo menos
     * un campo permitido.
     *
     * PATCH must include at least
     * one allowed field.
     */
    it(
      "returns HTTP 422 for an empty update body / devuelve HTTP 422 para un cuerpo de actualización vacío",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .patch(
              "/api/workspaces/507f1f77bcf86cd799439013",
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
          updateWorkspaceController,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Impide que el cliente modifique
     * campos controlados por el backend.
     *
     * Prevents the client from changing
     * backend-controlled fields.
     */
    it(
      "rejects backend-controlled update fields / rechaza campos de actualización controlados por el backend",
      async () => {
        const accessToken =
          createTokenForRole(
            USER_ROLES.OWNER,
          );

        const response =
          await request(
            createTestApp(),
          )
            .patch(
              "/api/workspaces/507f1f77bcf86cd799439013",
            )
            .set(
              "Authorization",
              `Bearer ${accessToken}`,
            )
            .send({
              name:
                "Talara ER-102 Updated",

              companyId:
                "507f1f77bcf86cd799439014",

              updatedBy:
                "507f1f77bcf86cd799439015",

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
          updateWorkspaceController,
        ).not.toHaveBeenCalled();
      },
    );
  },
);
