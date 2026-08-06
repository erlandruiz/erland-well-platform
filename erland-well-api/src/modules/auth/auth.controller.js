import { env } from "../../config/env.js";
import { loginUser, getCurrentUser } from "./auth.service.js";

import {
  createAuthenticationSession,
  refreshAuthenticationSession,
  revokeAuthenticationSession,
} from "./authSession.service.js";

import {
  clearRefreshTokenCookie,
  setRefreshTokenCookie,
} from "./refreshCookie.service.js";



/*
 * Inicia sesión, crea los tokens
 * y establece la cookie de sesión.
 *
 * Signs the user in, creates the tokens,
 * and sets the session cookie.
 */
export async function loginController(request, response, next) {
  try {
    /*
     * Comprueba las credenciales y devuelve
     * únicamente información pública.
     *
     * Checks the credentials and returns
     * only public information.
     */
    const user = await loginUser({
      email: request.body.email,
      password: request.body.password,
    });

    /*
     * Crea el Access Token, Refresh Token
     * y la sesión persistente.
     *
     * Creates the Access Token, Refresh Token,
     * and persistent session.
     */
    const { accessToken, refreshToken } = await createAuthenticationSession({
      userId: user.id,
      role: user.role,
      companyId: user.companyId,

      userAgent: request.get("user-agent") ?? null,

      ipAddress: request.ip ?? null,
    });

    /*
     * El Refresh Token no se incluye
     * dentro del cuerpo JSON.
     *
     * Se almacena únicamente en una
     * cookie httpOnly.
     *
     * The Refresh Token is not included
     * inside the JSON response body.
     *
     * It is stored only * The Refresh Token is not included
     * inside the JSON response body.
     *
     * It in an
     * httpOnly cookie.
     */
    setRefreshTokenCookie(response, refreshToken);

    return response.status(200).json({
      status: "success",

      data: {
        user,
        accessToken,
      },
    });
  } catch (error) {
    /*
     * Envía cualquier error al middleware
     * global de manejo de errores.
     *
     * Forwards any error to the global
     * error-handling middleware.
     */
    return next(error);
  }
  // email + password
  //        ↓
  // loginUser()
  //        ↓
  // createAuthenticationSession()
  //        ↓
  // Refresh Token → cookie httpOnly
  // Access Token  → respuesta JSON
}

/*
 * Renueva la sesión utilizando el Refresh Token
 * almacenado en la cookie Refresh Token
 httpOnly.
 *
 * Renews the session using the Refresh Token
 * stored in the httpOnly cookie.
 */
export async function refreshController(request, response, next) {
  try {
    /*
     * cookie-parser coloca las cookies
     * disponibles dentro de request.cookies.
     *
     * cookie-parser places the available
     * cookies inside request.cookies.
     */
    const currentRefreshToken = request.cookies?.[env.refreshTokenCookieName];

    /*
     * Verifica el Refresh Token, crea tokens
     * nuevos y reemplaza la sesión anterior.
     *
     * Verifies the Refresh Token, creates new
     * tokens, and replaces the previous session.
     */
    const { accessToken, refreshToken: newRefreshToken } =
      await refreshAuthenticationSession({
        refreshToken: currentRefreshToken,

        userAgent: request.get("user-agent") ?? null,

        ipAddress: request.ip ?? null,
      });

    /*
     * Reemplaza la cookie anterior por
     * el Refresh Token recién creado.
     *
     * Replaces the previous cookie with
     * the newly created Refresh Token.
     */
    setRefreshTokenCookie(response, newRefreshToken);

    /*
     * El cuerpo de la respuesta contiene
     * solamente el Access Token nuevo.
     *
     * The response body contains only
     * the new Access Token.
     */
    return response.status(200).json({
      status: "success",

      data: {
        accessToken,
      },
    });
  } catch (error) {
    /*
     * Los errores se envían al middleware
     * global de manejo de errores.
     *
     * Errors are forwarded to the global
     * error-handling middleware.
     */
    return next(error);
  }

  // Cookie httpOnly actual
  //         ↓
  // refreshAuthenticationSession()
  //         ↓
  // sesión anterior revocada
  //         ↓
  // sesión nueva creada
  //         ↓
  // cookie reemplazada
  //         ↓
  // Access Token nuevo en el JSON
}

/*
 * Cierra la sesión actual, revoca la sesión
 * persistente y elimina la cookie.
 *
 * Signs out the current user, revokes the
 * persistent session, and removes the cookie.
 */
export async function logoutController(request, response, next) {
  /*
   * Obtiene el Refresh Token almacenado
   * en la cookie httpOnly.
   *
   * Gets the Refresh Token stored
   * in the httpOnly cookie.
   */
  const refreshToken = request.cookies?.[env.refreshTokenCookieName];

  try {
    /*
     * La función es idempotente.
     *
     * Un token ausente, inválido o previamente
     * revocado no impide cerrar la sesión.
     *
     * The function is idempotent.
     *
     * A missing, invalid, or previously revoked
     * token does not prevent sign-out.
     */
    await revokeAuthenticationSession({
      refreshToken,
    });

    /*
     * Elimina la cookie utilizando exactamente
     * la misma ruta y opciones con las que
     * fue creada.
     *
     * Removes the cookie using exactly
     * the same path and options with which
     * it was created.
     */
    clearRefreshTokenCookie(response);

    /*
     * HTTP 204 indica que la operación terminó
     * correctamente y no devuelve contenido.
     *
     * HTTP 204 indicates that the operation
     * completed successfully and returns
     * no content.
     */
    return response.status(204).send();
  } catch (error) {
    /*
     * Aunque ocurra un error interno al revocar
     * la sesión, eliminamos la cookie local.
     *
     * Even if an internal error occurs while
     * revoking the session, we remove
     * the local cookie.
     */
    clearRefreshTokenCookie(response);

    return next(error);
  }

  //   Cookie con Refresh Token
  //         ↓
  // revokeAuthenticationSession()
  //         ↓
  // sesión revocada en MongoDB
  //         ↓
  // clearRefreshTokenCookie()
  //         ↓
  // HTTP 204 No Content
}

/*
 * Devuelve la información pública
 * del usuario autenticado actual.
 *
 * Returns the public information
 * of the current authenticated user.
 */
export async function meController(request, response, next) {
  try {
    /*
     * authenticate coloca la identidad
     * verificada dentro de request.auth.
     *
     * authenticate places the verified
     * identity inside request.auth.
     */
    const user = await getCurrentUser({
      userId: request.auth.userId,
    });

    return response.status(200).json({
      status: "success",

      data: {
        user,
      },
    });
  } catch (error) {
    /*
     * Envía los errores al middleware
     * global de manejo de errores.
     *
     * Forwards errors to the global
     * error-handling middleware.
     */
    return next(error);
  }

  //   El flujo de esta función será:

  // request.auth.userId
  //         ↓
  // getCurrentUser()
  //         ↓
  // comprobar usuario activo
  //         ↓
  // HTTP 200 con información pública
}
