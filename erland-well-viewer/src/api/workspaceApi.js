import {
  apiRequest,
  HTTP_METHODS,
} from "./apiClient.js";

/*
 * Construye la ruta de un Workspace
 * utilizando su identificador.
 *
 * Builds a Workspace endpoint
 * using its identifier.
 */
function buildWorkspaceByIdEndpoint(
  workspaceId,
) {
  return (
    `/api/workspaces/${
      encodeURIComponent(
        workspaceId,
      )
    }`
  );
}

/*
 * Obtiene los Workspaces activos
 * de la empresa autenticada.
 *
 * Gets the active Workspaces
 * of the authenticated company.
 */
export async function listWorkspaces({
  accessToken,
  signal =
    undefined,
}) {
  return apiRequest(
    "/api/workspaces",
    {
      method:
        HTTP_METHODS.GET,

      accessToken,
      signal,
    },
  );
}

/*
 * Obtiene un Workspace activo
 * mediante su identificador.
 *
 * Gets an active Workspace
 * by its identifier.
 */
export async function getWorkspaceById({
  workspaceId,
  accessToken,
  signal =
    undefined,
}) {
  return apiRequest(
    buildWorkspaceByIdEndpoint(
      workspaceId,
    ),
    {
      method:
        HTTP_METHODS.GET,

      accessToken,
      signal,
    },
  );
}

/*
 * Crea un Workspace utilizando el estado
 * técnico actual del Viewer.
 *
 * Creates a Workspace using the current
 * technical state of the Viewer.
 */
export async function createWorkspace({
  name,
  viewerState,
  accessToken,
  signal =
    undefined,
}) {
  return apiRequest(
    "/api/workspaces",
    {
      method:
        HTTP_METHODS.POST,

      body: {
        name,
        viewerState,
      },

      accessToken,
      signal,
    },
  );
}

/*
 * Actualiza parcialmente un Workspace.
 *
 * Partially updates a Workspace.
 *
 * updates puede contener:
 *
 * updates may contain:
 *
 * - name;
 * - viewerState;
 * - ambos campos.
 * - both fields.
 */
export async function updateWorkspace({
  workspaceId,
  updates,
  accessToken,
  signal =
    undefined,
}) {
  return apiRequest(
    buildWorkspaceByIdEndpoint(
      workspaceId,
    ),
    {
      method:
        HTTP_METHODS.PATCH,

      body:
        updates,

      accessToken,
      signal,
    },
  );
}

/*
 * Operaciones disponibles:
 *
 * Available operations:
 *
 * listWorkspaces()
 * └── GET /api/workspaces
 *
 * getWorkspaceById()
 * └── GET /api/workspaces/:workspaceId
 *
 * createWorkspace()
 * └── POST /api/workspaces
 *
 * updateWorkspace()
 * └── PATCH /api/workspaces/:workspaceId
 */