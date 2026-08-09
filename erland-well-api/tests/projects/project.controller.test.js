import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula el servicio de Project para comprobar
 * solamente las responsabilidades del controlador.
 *
 * Mocks the Project service to test only
 * the controller responsibilities.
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

import {
  createProject,
  getProjectById,
  listProjects,
  updateProject,
} from "../../src/modules/projects/project.service.js";

import {
  createProjectController,
  getProjectByIdController,
  listProjectsController,
  updateProjectController,
} from "../../src/modules/projects/project.controller.js";

/*
 * Crea un sistema de referencia
 * geográfica válido.
 *
 * Creates a valid geographic
 * reference system.
 */
function createValidGeographicReferenceSystem() {
  return {
    geodeticSystem:
      "Flat Earth",

    geodeticDatum:
      "WGS 1984",

    mapZone:
      "17S",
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
    status:
      vi.fn(),

    json:
      vi.fn(),
  };

  response.status
    .mockReturnValue(
      response,
    );

  return response;
}

/*
 * Pruebas de los controladores
 * HTTP de Project.
 *
 * Tests for the Project
 * HTTP controllers.
 */
describe(
  "Project controllers / Controladores de Project",
  () => {
    /*
     * Limpia los mocks antes
     * de cada prueba.
     *
     * Clears mocks before
     * every test.
     */
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba que la creación utilice
     * el body y la identidad autenticada.
     *
     * Checks that creation uses
     * the body and authenticated identity.
     */
    it(
      "creates a Project using request body and authenticated identity / crea un Project usando el cuerpo y la identidad autenticada",
      async () => {
        const geographicReferenceSystem =
          createValidGeographicReferenceSystem();

        const request = {
          body: {
            name:
              "Talara 2026",

            geographicReferenceSystem,
          },

          auth: {
            userId:
              "507f1f77bcf86cd799439011",

            companyId:
              "507f1f77bcf86cd799439012",

            role:
              "engineer",
          },
        };

        const project = {
          id:
            "507f1f77bcf86cd799439013",

          name:
            "Talara 2026",

          companyId:
            request.auth.companyId,

          geographicReferenceSystem,

          createdBy:
            request.auth.userId,

          updatedBy:
            request.auth.userId,

          schemaVersion:
            1,

          createdAt:
            new Date(
              "2026-08-08T20:00:00.000Z",
            ),

          updatedAt:
            new Date(
              "2026-08-08T20:00:00.000Z",
            ),
        };

        createProject
          .mockResolvedValue(
            project,
          );

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await createProjectController(
          request,
          response,
          next,
        );

        /*
         * companyId y createdBy deben proceder
         * exclusivamente de request.auth.
         *
         * companyId and createdBy must come
         * exclusively from request.auth.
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
            request.body.name,

          geographicReferenceSystem:
            request.body
              .geographicReferenceSystem,

          companyId:
            request.auth.companyId,

          createdBy:
            request.auth.userId,
        });

        /*
         * Una creación correcta devuelve 201.
         *
         * Successful creation returns 201.
         */
        expect(
          response.status,
        ).toHaveBeenCalledWith(
          201,
        );

        expect(
          response.json,
        ).toHaveBeenCalledWith({
          status:
            "success",

          data: {
            project,
          },
        });

        expect(
          next,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los errores durante
     * la creación lleguen al middleware global.
     *
     * Checks that creation errors
     * reach the global middleware.
     */
    it(
      "forwards Project creation errors to the error middleware / envía errores de creación al middleware global",
      async () => {
        const serviceError =
          new Error(
            "Project creation failed.",
          );

        createProject
          .mockRejectedValue(
            serviceError,
          );

        const request = {
          body: {
            name:
              "Talara 2026",

            geographicReferenceSystem:
              createValidGeographicReferenceSystem(),
          },

          auth: {
            userId:
              "507f1f77bcf86cd799439011",

            companyId:
              "507f1f77bcf86cd799439012",

            role:
              "engineer",
          },
        };

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await createProjectController(
          request,
          response,
          next,
        );

        expect(
          next,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          next,
        ).toHaveBeenCalledWith(
          serviceError,
        );

        expect(
          response.status,
        ).not.toHaveBeenCalled();

        expect(
          response.json,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el listado utilice
     * la empresa autenticada.
     *
     * Checks that listing uses
     * the authenticated company.
     */
    it(
      "lists Projects using authenticated company identity / lista Projects usando la empresa autenticada",
      async () => {
        const companyId =
          "507f1f77bcf86cd799439012";

        const projects = [
          {
            id:
              "507f1f77bcf86cd799439013",

            name:
              "Talara 2026",
          },

          {
            id:
              "507f1f77bcf86cd799439014",

            name:
              "Lobitos 2026",
          },
        ];

        listProjects
          .mockResolvedValue(
            projects,
          );

        const request = {
          auth: {
            userId:
              "507f1f77bcf86cd799439011",

            companyId,

            role:
              "viewer",
          },
        };

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await listProjectsController(
          request,
          response,
          next,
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
          response.status,
        ).toHaveBeenCalledWith(
          200,
        );

        expect(
          response.json,
        ).toHaveBeenCalledWith({
          status:
            "success",

          data: {
            projects,
          },
        });

        expect(
          next,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que errores del listado
     * lleguen al middleware global.
     *
     * Checks that listing errors
     * reach the global middleware.
     */
    it(
      "forwards Project listing errors to the error middleware / envía errores de listado al middleware global",
      async () => {
        const serviceError =
          new Error(
            "Project listing failed.",
          );

        listProjects
          .mockRejectedValue(
            serviceError,
          );

        const request = {
          auth: {
            userId:
              "507f1f77bcf86cd799439011",

            companyId:
              "507f1f77bcf86cd799439012",

            role:
              "viewer",
          },
        };

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await listProjectsController(
          request,
          response,
          next,
        );

        expect(
          next,
        ).toHaveBeenCalledWith(
          serviceError,
        );

        expect(
          response.status,
        ).not.toHaveBeenCalled();

        expect(
          response.json,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba la recuperación
     * de un Project por ID.
     *
     * Checks Project retrieval
     * by ID.
     */
    it(
      "retrieves a Project using route and authenticated data / recupera un Project usando ruta y autenticación",
      async () => {
        const projectId =
          "507f1f77bcf86cd799439013";

        const companyId =
          "507f1f77bcf86cd799439012";

        const project = {
          id:
            projectId,

          name:
            "Talara 2026",

          companyId,
        };

        getProjectById
          .mockResolvedValue(
            project,
          );

        const request = {
          params: {
            projectId,
          },

          auth: {
            userId:
              "507f1f77bcf86cd799439011",

            companyId,

            role:
              "viewer",
          },
        };

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await getProjectByIdController(
          request,
          response,
          next,
        );

        expect(
          getProjectById,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          getProjectById,
        ).toHaveBeenCalledWith({
          projectId,

          companyId,
        });

        expect(
          response.status,
        ).toHaveBeenCalledWith(
          200,
        );

        expect(
          response.json,
        ).toHaveBeenCalledWith({
          status:
            "success",

          data: {
            project,
          },
        });

        expect(
          next,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba errores durante
     * la recuperación por ID.
     *
     * Checks errors during
     * retrieval by ID.
     */
    it(
      "forwards Project retrieval errors to the error middleware / envía errores de recuperación al middleware global",
      async () => {
        const serviceError =
          new Error(
            "Project retrieval failed.",
          );

        getProjectById
          .mockRejectedValue(
            serviceError,
          );

        const request = {
          params: {
            projectId:
              "507f1f77bcf86cd799439013",
          },

          auth: {
            userId:
              "507f1f77bcf86cd799439011",

            companyId:
              "507f1f77bcf86cd799439012",

            role:
              "viewer",
          },
        };

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await getProjectByIdController(
          request,
          response,
          next,
        );

        expect(
          next,
        ).toHaveBeenCalledWith(
          serviceError,
        );

        expect(
          response.status,
        ).not.toHaveBeenCalled();

        expect(
          response.json,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba la actualización
     * de un Project.
     *
     * Checks Project update.
     */
    it(
      "updates a Project using route, body, and authenticated data / actualiza un Project usando ruta, body y autenticación",
      async () => {
        const projectId =
          "507f1f77bcf86cd799439013";

        const companyId =
          "507f1f77bcf86cd799439012";

        const userId =
          "507f1f77bcf86cd799439011";

        const updates = {
          name:
            "Talara 2026 Updated",
        };

        const project = {
          id:
            projectId,

          name:
            "Talara 2026 Updated",

          companyId,

          updatedBy:
            userId,
        };

        updateProject
          .mockResolvedValue(
            project,
          );

        const request = {
          params: {
            projectId,
          },

          auth: {
            userId,

            companyId,

            role:
              "engineer",
          },

          body:
            updates,
        };

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await updateProjectController(
          request,
          response,
          next,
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

          updates,
        });

        expect(
          response.status,
        ).toHaveBeenCalledWith(
          200,
        );

        expect(
          response.json,
        ).toHaveBeenCalledWith({
          status:
            "success",

          data: {
            project,
          },
        });

        expect(
          next,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que los errores durante
     * la actualización lleguen al middleware.
     *
     * Checks that update errors
     * reach the middleware.
     */
    it(
      "forwards Project update errors to the error middleware / envía errores de actualización al middleware global",
      async () => {
        const serviceError =
          new Error(
            "Project update failed.",
          );

        updateProject
          .mockRejectedValue(
            serviceError,
          );

        const request = {
          params: {
            projectId:
              "507f1f77bcf86cd799439013",
          },

          auth: {
            userId:
              "507f1f77bcf86cd799439011",

            companyId:
              "507f1f77bcf86cd799439012",

            role:
              "owner",
          },

          body: {
            name:
              "Talara 2026 Updated",
          },
        };

        const response =
          createMockResponse();

        const next =
          vi.fn();

        await updateProjectController(
          request,
          response,
          next,
        );

        expect(
          next,
        ).toHaveBeenCalledWith(
          serviceError,
        );

        expect(
          response.status,
        ).not.toHaveBeenCalled();

        expect(
          response.json,
        ).not.toHaveBeenCalled();
      },
    );
  },
);