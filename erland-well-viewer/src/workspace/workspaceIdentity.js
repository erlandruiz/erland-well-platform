/*
 * Nombre del parámetro utilizado en la URL.
 * Name of the parameter used in the URL.
 *
 * Ejemplo / Example:
 * ?workspace=ws- / Example:
 * ?123456
 */
export const WORKSPACE_QUERY_PARAMETER =
  "workspace";

/*
 * Prefijo utilizado para guardar cada espacio
 * de trabajo de forma independiente.
 *
 * Prefix used to save each workspace
 * independently.
 */
export const WORKSPACE_STORAGE_PREFIX =
  "erland-well-viewer-workspace";

/*
 * Crea un identificador único para un nuevo
 * espacio de trabajo.
 *
 * Creates a unique identifier for a new
 * workspace.
 */
export function createWorkspaceId() {
  /*
   * Los navegadores modernos pueden generar
   * un UUID seguro mediante crypto.randomUUID().
   *
   * Modern browsers can generate a secure UUID
   * using crypto.randomUUID().
   */
  const uniqueValue =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;

  return `ws-${uniqueValue}`;
}

/*
 * Comprueba que el identificador tenga
 * un formato válido.
 *
 * Checks that the identifier has
 * a valid format.
 */
export function isValidWorkspaceId(
  workspaceId,
) {
  if (typeof workspaceId !== "string") {
    return false;
  }

  return /^ws-[a-zA-Z0-9-]{8,}$/.test(
    workspaceId,
  );
}

/*
 * Obtiene el identificador del workspace
 * desde la URL.
 *
 * Gets the workspace identifier
 * from the URL.
 */
export function getWorkspaceIdFromUrl() {
  const searchParams =
    new URLSearchParams(
      window.location.search,
    );

  const workspaceId =
    searchParams.get(
      WORKSPACE_QUERY_PARAMETER,
    );

  if (!isValidWorkspaceId(workspaceId)) {
    return null;
  }

  return workspaceId;
}

/*
 * Coloca el identificador del workspace
 * en la URL sin recargar la aplicación.
 *
 * Places the workspace identifier
 * in the URL without reloading the app.
 */
export function setWorkspaceIdInUrl(
  workspaceId,
) {
  if (!isValidWorkspaceId(workspaceId)) {
    throw new Error(
      `Invalid workspace ID: ${workspaceId}.`,
    );
  }

  const url = new URL(
    window.location.href,
  );

  url.searchParams.set(
    WORKSPACE_QUERY_PARAMETER,
    workspaceId,
  );

  window.history.replaceState(
    {},
    "",
    url.toString(),
  );
}

/*
 * Obtiene el workspace indicado en la URL.
 *
 * Cuando la URL no contiene uno, crea un
 * identificador nuevo y lo agrega.
 *
 * Gets the workspace indicated in the URL.
 *
 * When the URL does not contain one, it creates
 * a new identifier and adds it.
 */
export function getOrCreateWorkspaceId() {
  const existingWorkspaceId =
    getWorkspaceIdFromUrl();

  if (existingWorkspaceId) {
    return existingWorkspaceId;
  }

  const newWorkspaceId =
    createWorkspaceId();

  setWorkspaceIdInUrl(
    newWorkspaceId,
  );

  return newWorkspaceId;
}

/*
 * Genera la clave de localStorage para un
 * espacio de trabajo específico.
 *
 * Generates the localStorage key for a
 * specific workspace.
 */
export function getWorkspaceStorageKey(
  workspaceId,
) {
  if (!isValidWorkspaceId(workspaceId)) {
    throw new Error(
      `Invalid workspace ID: ${workspaceId}.`,
    );
  }

  return `${WORKSPACE_STORAGE_PREFIX}:${workspaceId}`;
}

// Cuando el usuario abra la página principal:

// https://erland-well-platform.vercel.app/

// la aplicación podrá convertirla automáticamente en algo parecido a:

// https://erland-well-platform.vercel.app/?workspace=ws-a12b34c5

// Al abrir nuevamente la página principal en otra pestaña, se generará otro identificador:

// Pestaña A
// ?workspace=ws-a12b34c5

// Pestaña B
// ?workspace=ws-z98y76x5

// Posteriormente, los datos se guardarán así:

// erland-well-viewer-workspace:ws-a12b34c5
// erland-well-viewer-workspace:ws-z98y76x5