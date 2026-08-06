import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula el cliente HTTP para comprobar
 * solamente el contrato de workspaceApi.
 *
 * Mocks the HTTP client to test only
 * the workspaceApi contract.
 */
vi.mock(
  "../../src/api/apiClient.js",
  () => ({
    HTTP_METHODS: {
      GET:
        "GET",

      POST:
        "POST",

      PUT:
        "PUT",

      PATCH:
        "PATCH",

      DELETE:
        "DELETE",
    },

    apiRequest:
      vi.fn(),
  }),
);

import {
  apiRequest,
} from "../../src/api/apiClient.js";

import {
  createWorkspace,
  getWorkspaceById,
  listWorkspaces,
  updateWorkspace,
} from "../../src/api/workspaceApi.js";

/*
 * Pruebas de las solicitudes HTTP utilizadas
 * para trabajar con Workspaces.
 *
 * Tests for the HTTP requests used
 * to work with Workspaces.
 */
describe(
  "Workspace API / API de Workspaces",
  () => {
    /*
     * Limpia el historial del mock
     * antes de cada prueba.
     *
     * Clears the mock history
     * before each test.
     */
    beforeEach(
      () => {
        vi.clearAllMocks();
      },
    );

    /*
     * Comprueba la solicitud utilizada
     * para listar Workspaces.
     *
     * Checks the request used
     * to list Workspaces.
     */
    it(
      "lists Workspaces with the authenticated Access Token / lista Workspaces con el Access Token autenticado",
      async () => {
        const accessToken =
          "workspace-access-token";

        const signal =
          new AbortController()
            .signal;

        const apiResponse = {
          status:
            "success",

          data: {
            workspaces:
              [],
          },
        };

        apiRequest.mockResolvedValue(
          apiResponse,
        );

        const result =
          await listWorkspaces({
            accessToken,
            signal,
          });

        expect(
          apiRequest,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          apiRequest,
        ).toHaveBeenCalledWith(
          "/api/workspaces",
          {
            method:
              "GET",

            accessToken,
            signal,
          },
        );

        expect(
          result,
        ).toBe(
          apiResponse,
        );
      },
    );

    /*
     * Comprueba que workspaceId sea incorporado
     * y codificado correctamente en la ruta.
     *
     * Checks that workspaceId is included
     * and correctly encoded in the endpoint.
     */
    it(
      "gets a Workspace using an encoded identifier / obtiene un Workspace utilizando un identificador codificado",
      async () => {
        const accessToken =
          "workspace-access-token";

        const workspaceId =
          "workspace/id with spaces";

        const apiResponse = {
          status:
            "success",

          data: {
            workspace: {
              id:
                workspaceId,
            },
          },
        };

        apiRequest.mockResolvedValue(
          apiResponse,
        );

        const result =
          await getWorkspaceById({
            workspaceId,
            accessToken,
          });

        expect(
          apiRequest,
        ).toHaveBeenCalledWith(
          "/api/workspaces/workspace%2Fid%20with%20spaces",
          {
            method:
              "GET",

            accessToken,

            signal:
              undefined,
          },
        );

        expect(
          result,
        ).toBe(
          apiResponse,
        );
      },
    );

    /*
     * Comprueba que la creación envíe
     * nombre y estado técnico completos.
     *
     * Checks that creation submits
     * the name and complete technical state.
     */
    it(
      "creates a Workspace with name and Viewer state / crea un Workspace con nombre y estado del Viewer",
      async () => {
        const accessToken =
          "workspace-access-token";

        const viewerState = {
          unitSystem:
            "feet",

          plannedSurveys: [
            {
              md:
                1000,

              inc:
                10,

              azi:
                90,

              dateTime:
                "2026-07-30T15:30:00",
            },
          ],

          actualSurveys: [
            {
              md:
                1000,

              inc:
                10,

              azi:
                90,

              dateTime:
                "2026-07-30T15:30:10",
            },
          ],

          verticalSectionDirection:
            90,

          trajectoryDisplayMode:
            "both",
        };

        const apiResponse = {
          status:
            "success",

          data: {
            workspace: {
              id:
                "6a716cc82d69c4f7546134d2",

              name:
                "Talara ER-102",

              viewerState,
            },
          },
        };

        apiRequest.mockResolvedValue(
          apiResponse,
        );

        const result =
          await createWorkspace({
            name:
              "Talara ER-102",

            viewerState,

            accessToken,
          });

        expect(
          apiRequest,
        ).toHaveBeenCalledWith(
          "/api/workspaces",
          {
            method:
              "POST",

            body: {
              name:
                "Talara ER-102",

              viewerState,
            },

            accessToken,

            signal:
              undefined,
          },
        );

        expect(
          result,
        ).toBe(
          apiResponse,
        );
      },
    );

    /*
     * Comprueba que una actualización parcial
     * utilice PATCH y conserve el cuerpo recibido.
     *
     * Checks that a partial update uses PATCH
     * and preserves the submitted body.
     */
    it(
      "updates a Workspace using PATCH / actualiza un Workspace utilizando PATCH",
      async () => {
        const workspaceId =
          "6a716cc82d69c4f7546134d2";

        const accessToken =
          "workspace-access-token";

        const updates = {
          name:
            "Talara ER-102 Updated",
        };

        const apiResponse = {
          status:
            "success",

          data: {
            workspace: {
              id:
                workspaceId,

              name:
                updates.name,
            },
          },
        };

        apiRequest.mockResolvedValue(
          apiResponse,
        );

        const result =
          await updateWorkspace({
            workspaceId,
            updates,
            accessToken,
          });

        expect(
          apiRequest,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          apiRequest,
        ).toHaveBeenCalledWith(
          `/api/workspaces/${workspaceId}`,
          {
            method:
              "PATCH",

            body:
              updates,

            accessToken,

            signal:
              undefined,
          },
        );

        expect(
          result,
        ).toBe(
          apiResponse,
        );
      },
    );
  },
);