import {
  apiRequest,
  HTTP_METHODS,
} from "./apiClient.js";

/*
 * Inicia sesión utilizando correo
 * electrónico y contraseña.
 *
 * Signs in using an email address
 * and password.
 */
export async function login({
  email,
  password,
  signal =
    undefined,
}) {
  return apiRequest(
    "/api/auth/login",
    {
      method:
        HTTP_METHODS.POST,

      body: {
        email,
        password,
      },

      signal,
    },
  );
}

/*
 * Renueva el Access Token utilizando
 * la cookie HttpOnly del Refresh Token.
 *
 * Refreshes the Access Token using
 * the Refresh Token HttpOnly cookie.
 */
export async function refreshSession({
  signal =
    undefined,
} = {}) {
  return apiRequest(
    "/api/auth/refresh",
    {
      method:
        HTTP_METHODS.POST,

      signal,
    },
  );
}

/*
 * Obtiene la información pública
 * del usuario autenticado.
 *
 * Gets the public information
 * of the authenticated user.
 */
export async function getAuthenticatedUser({
  accessToken,
  signal =
    undefined,
}) {
  return apiRequest(
    "/api/auth/me",
    {
      method:
        HTTP_METHODS.GET,

      accessToken,
      signal,
    },
  );
}

/*
 * Cierra la sesión persistente y elimina
 * la cookie HttpOnly del Refresh Token.
 *
 * Ends the persistent session and removes
 * the Refresh Token HttpOnly cookie.
 */
export async function logout({
  signal =
    undefined,
} = {}) {
  return apiRequest(
    "/api/auth/logout",
    {
      method:
        HTTP_METHODS.POST,

      signal,
    },
  );
}

// login()
// └── POST /api/auth/login

// refreshSession()
// └── POST /api/auth/refresh

// getAuthenticatedUser()
// └── GET /api/auth/me

// logout()
// └── POST /api/auth/logout