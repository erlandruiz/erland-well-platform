import {
  apiRequest,
  HTTP_METHODS,
} from "./apiClient.js";

/*
 * Consulta el estado básico de
 * Erland Well API.
 *
 * Checks the basic status of
 * Erland Well API.
 */
export async function getApiHealth({
  signal =
    undefined,
} = {}) {
  return apiRequest(
    "/health",
    {
      method:
        HTTP_METHODS.GET,

      signal,
    },
  );
}