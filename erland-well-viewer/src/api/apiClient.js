import {
  buildApiUrl,
} from "../config/api.js";

/*
 * Métodos HTTP permitidos por
 * el cliente de Erland Well API.
 *
 * HTTP methods allowed by
 * the Erland Well API client.
 */
export const HTTP_METHODS = {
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
};

/*
 * Error normalizado recibido
 * desde Erland Well API.
 *
 * Normalized error received
 * from Erland Well API.
 */
export class ApiError extends Error {
  constructor({
    message,
    statusCode,
    code = null,
    details = null,
  }) {
    super(message);

    this.name =
      "ApiError";

    this.statusCode =
      statusCode;

    this.code =
      code;

    this.details =
      details;
  }
}

/*
 * Intenta convertir la respuesta
 * HTTP a JSON.
 *
 * Attempts to convert the HTTP
 * response to JSON.
 */
async function parseJsonResponse(
  response,
) {
  const contentType =
    response.headers.get(
      "content-type",
    );

  if (
    !contentType?.includes(
      "application/json",
    )
  ) {
    return null;
  }

  return response.json();
}

/*
 * Realiza una solicitud a
 * Erland Well API.
 *
 * Performs a request to
 * Erland Well API.
 */
export async function apiRequest(
  endpoint,
  {
    method =
      HTTP_METHODS.GET,

    body =
      undefined,

    accessToken =
      null,

    signal =
      undefined,
  } = {},
) {
  const headers = {
    Accept:
      "application/json",
  };

  /*
   * Solo enviamos Content-Type
   * cuando existe un cuerpo.
   *
   * Content-Type is sent only
   * when a body exists.
   */
  if (body !== undefined) {
    headers["Content-Type"] =
      "application/json";
  }

  /*
   * El Access Token se envía
   * mediante el esquema Bearer.
   *
   * The Access Token is sent
   * through the Bearer scheme.
   */
  if (accessToken) {
    headers.Authorization =
      `Bearer ${accessToken}`;
  }

  let response;

  try {
    response = await fetch(
      buildApiUrl(endpoint),
      {
        method,

        headers,

        /*
         * Permite que el navegador envíe
         * la cookie HttpOnly de refresh.
         *
         * Allows the browser to send
         * the HttpOnly refresh cookie.
         */
        credentials:
          "include",

        body:
          body === undefined
            ? undefined
            : JSON.stringify(body),

        signal,
      },
    );
  } catch (error) {
    /*
     * Conserva AbortError para que
     * la interfaz pueda identificarlo.
     *
     * Preserves AbortError so the
     * interface can identify it.
     */
    if (error?.name === "AbortError") {
      throw error;
    }

    throw new ApiError({
      message:
        "Unable to connect to Erland Well API.",

      statusCode:
        0,

      code:
        "API_CONNECTION_FAILED",

      details:
        error instanceof Error
          ? error.message
          : null,
    });
  }

  const responseData =
    await parseJsonResponse(
      response,
    );

  if (!response.ok) {
    throw new ApiError({
      message:
        responseData?.message ??
        "Erland Well API returned an error.",

      statusCode:
        response.status,

      code:
        responseData?.code ??
        "API_REQUEST_FAILED",

      details:
        responseData?.details ??
        null,
    });
  }

  return responseData;
}

// Qué resuelve este cliente

// La misma función servirá después para:

// GET  /health
// POST /api/auth/login
// GET  /api/auth/me
// POST /api/auth/refresh
// POST /api/auth/logout
// GET  /api/invitations

// También deja preparados dos aspectos importantes:

// Authorization: Bearer <accessToken>
// credentials: include

// El primero transportará el Access Token. El segundo permitirá trabajar con la cookie HttpOnly del Refresh Token.