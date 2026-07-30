/*
 * Dirección predeterminada de la API
 * durante el desarrollo local.
 *
 * Default API address
 * during local development.
 */
export const DEFAULT_API_BASE_URL =
  "http://localhost:3000";

/*
 * Elimina las barras finales de una URL.
 *
 * Removes trailing slashes from a URL.
 */
function removeTrailingSlashes(value) {
  return value.replace(/\/+$/, "");
}

/*
 * Obtiene la dirección configurada para
 * Erland Well API.
 *
 * Vite expone al navegador únicamente las
 * variables que comienzan con VITE_.
 *
 * Gets the configured address for
 * Erland Well API.
 *
 * Vite exposes to the browser only variables
 * whose names begin with VITE_.
 */
export function getApiBaseUrl() {
  const configuredApiBaseUrl =
    import.meta.env
      ?.VITE_API_BASE_URL
      ?.trim();

  if (!configuredApiBaseUrl) {
    return DEFAULT_API_BASE_URL;
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(
      configuredApiBaseUrl,
    );
  } catch {
    throw new Error(
      "VITE_API_BASE_URL must be a valid URL.",
    );
  }

  /*
   * La comunicación con la API solamente
   * puede utilizar HTTP o HTTPS.
   *
   * Communication with the API may only
   * use HTTP or HTTPS.
   */
  if (
    parsedUrl.protocol !== "http:" &&
    parsedUrl.protocol !== "https:"
  ) {
    throw new Error(
      "VITE_API_BASE_URL must use HTTP or HTTPS.",
    );
  }

  /*
   * La URL base no debe contener parámetros
   * de consulta ni fragmentos.
   *
   * The base URL must not contain
   * query parameters or fragments.
   */
  if (
    parsedUrl.search ||
    parsedUrl.hash
  ) {
    throw new Error(
      "VITE_API_BASE_URL must not contain a query or fragment.",
    );
  }

  return removeTrailingSlashes(
    parsedUrl.toString(),
  );
}

/*
 * Construye la dirección completa de
 * un endpoint de la API.
 *
 * Builds the complete address
 * of an API endpoint.
 */
export function buildApiUrl(endpoint) {
  if (
    typeof endpoint !== "string" ||
    !endpoint.startsWith("/")
  ) {
    throw new Error(
      "API endpoint must start with '/'.",
    );
  }

  return `${getApiBaseUrl()}${endpoint}`;
}