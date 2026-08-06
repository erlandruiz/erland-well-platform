import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Simula el servicio para comprobar solamente
 * las responsabilidades del controlador.
 *
 * Mocks the service to test only
 * the controller responsibilities.
 */
vi.mock("../../src/modules/workspaces/workspace.service.js", () => ({
  createWorkspace: vi.fn(),
}));

/*
 * Simula el servicio de listado para comprobar
 * únicamente las responsabilidades del controlador.
 *
 * Mocks the listing service to test only
 * the controller responsibilities.
 */
vi.mock("../../src/modules/workspaces/workspaceListing.service.js", () => ({
  listWorkspaces: vi.fn(),
}));

/*
 * Simula el servicio de recuperación para comprobar
 * únicamente las responsabilidades del controlador.
 *
 * Mocks the retrieval service to test only
 * the controller responsibilities.
 */
vi.mock("../../src/modules/workspaces/workspaceRetrieval.service.js", () => ({
  getWorkspaceById: vi.fn(),
}));

/*
 * Simula el servicio de actualización para comprobar
 * únicamente las responsabilidades del controlador.
 *
 * Mocks the update service to test only
 * the controller responsibilities.
 */
vi.mock("../../src/modules/workspaces/workspaceUpdate.service.js", () => ({
  updateWorkspace: vi.fn(),
}));

import { createWorkspace } from "../../src/modules/workspaces/workspace.service.js";

import { listWorkspaces } from "../../src/modules/workspaces/workspaceListing.service.js";

import { getWorkspaceById } from "../../src/modules/workspaces/workspaceRetrieval.service.js";

import { updateWorkspace } from "../../src/modules/workspaces/workspaceUpdate.service.js";

import {
  createWorkspaceController,
  getWorkspaceByIdController,
  listWorkspacesController,
  updateWorkspaceController,
} from "../../src/modules/workspaces/workspace.controller.js";

/*
 * Crea un estado válido del Viewer
 * para las pruebas del controlador.
 *
 * Creates valid Viewer state
 * for the controller tests.
 */
function createValidViewerState() {
  return {
    unitSystem: "feet",

    plannedSurveys: [
      {
        md: 0,

        inc: 0,

        azi: 0,

        dateTime: "2026-07-30T15:30:00",
      },
    ],

    actualSurveys: [
      {
        md: 0,

        inc: 0,

        azi: 0,

        dateTime: "2026-07-30T15:30:05",
      },
    ],

    verticalSectionDirection: 90,

    trajectoryDisplayMode: "both",
  };
}

/*
 * Crea una respuesta HTTP simulada
 * compatible con response.status().json().
 *
 * Creates a mocked HTTP response compatible
 * with response.status().json().
 */
function createMockResponse() {
  const response = {
    status: vi.fn(),

    json: vi.fn(),
  };

  response.status.mockReturnValue(response);

  return response;
}

/*
 * Pruebas del controlador encargado
 * de crear Workspaces.
 *
 * Tests for the controller responsible
 * for creating Workspaces.
 */
describe("Workspace controllers / Controladores de Workspaces", () => {
  /*
   * Limpia los mocks antes
   * de cada prueba.
   *
   * Clears mocks before
   * every test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba que el controlador utilice
   * el body y la identidad autenticada.
   *
   * Checks that the controller uses
   * the body and authenticated identity.
   */
  it("creates a Workspace using request body and authenticated identity / crea un Workspace usando el cuerpo de la solicitud y la identidad autenticada", async () => {
    const viewerState = createValidViewerState();

    const request = {
      body: {
        name: "Talara ER-102",

        viewerState,
      },

      auth: {
        userId: "507f1f77bcf86cd799439011",

        companyId: "507f1f77bcf86cd799439012",

        role: "engineer",
      },
    };

    const workspace = {
      id: "507f1f77bcf86cd799439013",

      name: "Talara ER-102",

      companyId: request.auth.companyId,

      createdBy: request.auth.userId,

      updatedBy: request.auth.userId,

      schemaVersion: 1,

      coreVersion: "0.5.0",

      viewerState,

      createdAt: new Date("2026-08-02T21:30:00.000Z"),

      updatedAt: new Date("2026-08-02T21:30:00.000Z"),
    };

    createWorkspace.mockResolvedValue(workspace);

    const response = createMockResponse();

    const next = vi.fn();

    await createWorkspaceController(request, response, next);

    /*
     * companyId y createdBy deben proceder
     * exclusivamente de request.auth.
     *
     * companyId and createdBy must come
     * exclusively from request.auth.
     */
    expect(createWorkspace).toHaveBeenCalledTimes(1);

    expect(createWorkspace).toHaveBeenCalledWith({
      name: request.body.name,

      viewerState: request.body.viewerState,

      companyId: request.auth.companyId,

      createdBy: request.auth.userId,
    });

    /*
     * La creación correcta debe responder
     * con HTTP 201.
     *
     * Successful creation must respond
     * with HTTP 201.
     */
    expect(response.status).toHaveBeenCalledWith(201);

    expect(response.json).toHaveBeenCalledWith({
      status: "success",

      data: {
        workspace,
      },
    });

    expect(next).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que los errores del servicio
   * se envíen al middleware global.
   *
   * Checks that service errors are forwarded
   * to the global middleware.
   */
  it("forwards service errors to the error middleware / envía los errores del servicio al middleware de errores", async () => {
    const serviceError = new Error("Workspace creation failed.");

    createWorkspace.mockRejectedValue(serviceError);

    const request = {
      body: {
        name: "Talara ER-102",

        viewerState: createValidViewerState(),
      },

      auth: {
        userId: "507f1f77bcf86cd799439011",

        companyId: "507f1f77bcf86cd799439012",

        role: "engineer",
      },
    };

    const response = createMockResponse();

    const next = vi.fn();

    await createWorkspaceController(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);

    expect(next).toHaveBeenCalledWith(serviceError);

    /*
     * Cuando ocurre un error, el controlador
     * no debe producir una respuesta exitosa.
     *
     * When an error occurs, the controller
     * must not produce a successful response.
     */
    expect(response.status).not.toHaveBeenCalled();

    expect(response.json).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que el controlador liste
   * los Workspaces de la empresa autenticada.
   *
   * Checks that the controller lists
   * Workspaces from the authenticated company.
   */
  it("lists company Workspaces using authenticated identity / lista los Workspaces de la empresa usando la identidad autenticada", async () => {
    const companyId = "507f1f77bcf86cd799439012";

    const workspaces = [
      {
        id: "507f1f77bcf86cd799439013",

        name: "Talara ER-102",
      },

      {
        id: "507f1f77bcf86cd799439014",

        name: "Piura ER-205",
      },
    ];

    listWorkspaces.mockResolvedValue(workspaces);

    const request = {
      auth: {
        userId: "507f1f77bcf86cd799439011",

        companyId,

        role: "viewer",
      },
    };

    const response = createMockResponse();

    const next = vi.fn();

    await listWorkspacesController(request, response, next);

    /*
     * companyId debe proceder exclusivamente
     * de request.auth.
     *
     * companyId must come exclusively
     * from request.auth.
     */
    expect(listWorkspaces).toHaveBeenCalledTimes(1);

    expect(listWorkspaces).toHaveBeenCalledWith({
      companyId,
    });

    /*
     * Un listado correcto debe responder
     * con HTTP 200.
     *
     * A successful listing must respond
     * with HTTP 200.
     */
    expect(response.status).toHaveBeenCalledWith(200);

    expect(response.json).toHaveBeenCalledWith({
      status: "success",

      data: {
        workspaces,
      },
    });

    expect(next).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que los errores del servicio
   * de listado se envíen al middleware global.
   *
   * Checks that listing service errors
   * are forwarded to the global middleware.
   */
  it("forwards listing service errors to the error middleware / envía los errores del servicio de listado al middleware de errores", async () => {
    const serviceError = new Error("Workspace listing failed.");

    listWorkspaces.mockRejectedValue(serviceError);

    const request = {
      auth: {
        userId: "507f1f77bcf86cd799439011",

        companyId: "507f1f77bcf86cd799439012",

        role: "viewer",
      },
    };

    const response = createMockResponse();

    const next = vi.fn();

    await listWorkspacesController(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);

    expect(next).toHaveBeenCalledWith(serviceError);

    /*
     * Cuando ocurre un error, el controlador
     * no debe producir una respuesta exitosa.
     *
     * When an error occurs, the controller
     * must not produce a successful response.
     */
    expect(response.status).not.toHaveBeenCalled();

    expect(response.json).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que el controlador recupere
   * un Workspace mediante su identificador.
   *
   * Checks that the controller retrieves
   * a Workspace by its identifier.
   */
  it("retrieves a Workspace using route and authenticated data / recupera un Workspace usando los datos de la ruta y de autenticación", async () => {
    const workspaceId = "507f1f77bcf86cd799439013";

    const companyId = "507f1f77bcf86cd799439012";

    const workspace = {
      id: workspaceId,

      name: "Talara ER-102",

      companyId,
    };

    getWorkspaceById.mockResolvedValue(workspace);

    const request = {
      params: {
        workspaceId,
      },

      auth: {
        userId: "507f1f77bcf86cd799439011",

        companyId,

        role: "viewer",
      },
    };

    const response = createMockResponse();

    const next = vi.fn();

    await getWorkspaceByIdController(request, response, next);

    /*
     * workspaceId debe proceder de request.params
     * y companyId de request.auth.
     *
     * workspaceId must come from request.params
     * and companyId from request.auth.
     */
    expect(getWorkspaceById).toHaveBeenCalledTimes(1);

    expect(getWorkspaceById).toHaveBeenCalledWith({
      workspaceId,

      companyId,
    });

    expect(response.status).toHaveBeenCalledWith(200);

    expect(response.json).toHaveBeenCalledWith({
      status: "success",

      data: {
        workspace,
      },
    });

    expect(next).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que los errores del servicio
   * de recuperación lleguen al middleware global.
   *
   * Checks that retrieval service errors
   * reach the global middleware.
   */
  it("forwards Workspace retrieval errors to the error middleware / envía los errores de recuperación del Workspace al middleware de errores", async () => {
    const serviceError = new Error("Workspace retrieval failed.");

    getWorkspaceById.mockRejectedValue(serviceError);

    const request = {
      params: {
        workspaceId: "507f1f77bcf86cd799439013",
      },

      auth: {
        userId: "507f1f77bcf86cd799439011",

        companyId: "507f1f77bcf86cd799439012",

        role: "viewer",
      },
    };

    const response = createMockResponse();

    const next = vi.fn();

    await getWorkspaceByIdController(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);

    expect(next).toHaveBeenCalledWith(serviceError);

    /*
     * Cuando ocurre un error, el controlador
     * no debe producir una respuesta exitosa.
     *
     * When an error occurs, the controller
     * must not produce a successful response.
     */
    expect(response.status).not.toHaveBeenCalled();

    expect(response.json).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que el controlador actualice
   * un Workspace usando datos autenticados.
   *
   * Checks that the controller updates
   * a Workspace using authenticated data.
   */
  it("updates a Workspace using route, body, and authenticated data / actualiza un Workspace usando los datos de la ruta, el cuerpo y la autenticación", async () => {
    const workspaceId = "507f1f77bcf86cd799439013";

    const companyId = "507f1f77bcf86cd799439012";

    const userId = "507f1f77bcf86cd799439011";

    const updates = {
      name: "Talara ER-102 Updated",
    };

    const workspace = {
      id: workspaceId,

      name: "Talara ER-102 Updated",

      companyId,

      updatedBy: userId,
    };

    updateWorkspace.mockResolvedValue(workspace);

    const request = {
      params: {
        workspaceId,
      },

      auth: {
        userId,

        companyId,

        role: "engineer",
      },

      body: updates,
    };

    const response = createMockResponse();

    const next = vi.fn();

    await updateWorkspaceController(request, response, next);

    /*
     * Los identificadores autenticados no deben
     * proceder del cuerpo de la solicitud.
     *
     * Authenticated identifiers must not come
     * from the request body.
     */
    expect(updateWorkspace).toHaveBeenCalledTimes(1);

    expect(updateWorkspace).toHaveBeenCalledWith({
      workspaceId,

      companyId,

      updatedBy: userId,

      updates,
    });

    expect(response.status).toHaveBeenCalledWith(200);

    expect(response.json).toHaveBeenCalledWith({
      status: "success",

      data: {
        workspace,
      },
    });

    expect(next).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que los errores del servicio
   * de actualización lleguen al middleware global.
   *
   * Checks that update service errors
   * reach the global middleware.
   */
  it("forwards Workspace update errors to the error middleware / envía los errores de actualización del Workspace al middleware de errores", async () => {
    const serviceError = new Error("Workspace update failed.");

    updateWorkspace.mockRejectedValue(serviceError);

    const request = {
      params: {
        workspaceId: "507f1f77bcf86cd799439013",
      },

      auth: {
        userId: "507f1f77bcf86cd799439011",

        companyId: "507f1f77bcf86cd799439012",

        role: "owner",
      },

      body: {
        name: "Talara ER-102 Updated",
      },
    };

    const response = createMockResponse();

    const next = vi.fn();

    await updateWorkspaceController(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);

    expect(next).toHaveBeenCalledWith(serviceError);

    expect(response.status).not.toHaveBeenCalled();

    expect(response.json).not.toHaveBeenCalled();
  });
});
