import { env } from "../../config/env.js";

/*
 * Conversión de unidades de tiempo
 * a milisegundos.
 *
 * Time unit conversion
 * to milliseconds.
 */
const DURATION_UNIT_TO_MILLISECONDS =
  Object.freeze({
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
    y: 365 * 24 * 60 * 60 * 1000,
  });

/*
 * Convierte una duración como "15m" o "7d"
 * a milisegundos.
 *
 * Converts a duration such as "15m" or "7d"
 * to milliseconds.
 */
function convertDurationToMilliseconds(
  duration,
) {
  const durationMatch =
    /^(\d+)(ms|s|m|h|d|w|y)$/.exec(
      duration,
    );

  if (!durationMatch) {
    throw new TypeError(
      "Duration must use a supported format.",
    );
  }

  const durationAmount =
    Number(durationMatch[1]);

  const durationUnit =
    durationMatch[2];

  return (
    durationAmount *
    DURATION_UNIT_TO_MILLISECONDS[
      durationUnit
    ]
  );
}

/*
 * Duración de la cookie alineada con
 * la duración del Refresh Token.
 *
 * Cookie lifetime aligned with
 * the Refresh Token lifetime.
 */
const refreshCookieMaxAge =
  convertDurationToMilliseconds(
    env.jwtRefreshExpiresIn,
  );

/*
 * Devuelve las opciones utilizadas
 * por la cookie del Refresh Token.
 *
 * Returns the options used
 * by the Refresh Token cookie.
 */
export function getRefreshCookieOptions() {
  const isProduction =
    env.nodeEnvironment === "production";

  return {
    /*
     * Impide que JavaScript del navegador
     * pueda leer la cookie.
     *
     * Prevents browser JavaScript
     * from reading the cookie.
     */
    httpOnly: true,

    /*
     * En producción, la cookie solamente
     * podrá enviarse mediante HTTPS.
     *
     * In production, the cookie can only
     * be sent through HTTPS.
     */
    secure: isProduction,

    /*
     * En desarrollo usamos lax.
     *
     * En producción usamos none para permitir
     * frontend y API en dominios diferentes.
     *
     * In development, we use lax.
     *
     * In production, we use none to allow
     * the frontend and API on different domains.
     */
    sameSite:
      isProduction
        ? "none"
        : "lax",

    /*
     * Limita la cookie a las rutas
     * del módulo de autenticación.
     *
     * Restricts the cookie to
     * authentication module routes.
     */
    path: "/api/auth",

    /*
     * Express recibe maxAge
     * en milisegundos.
     *
     * Express receives maxAge
     * in milliseconds.
     */
    maxAge: refreshCookieMaxAge,
  };
}

/*
 * Guarda el Refresh Token dentro
 * de una cookie httpOnly.
 *
 * Stores the Refresh Token inside
 * an httpOnly cookie.
 */
export function setRefreshTokenCookie(
  response,
  refreshToken,
) {
  if (
    typeof refreshToken !== "string" ||
    refreshToken.trim().length === 0
  ) {
    throw new TypeError(
      "Refresh token must be a non-empty string.",
    );
  }

  response.cookie(
    env.refreshTokenCookieName,
    refreshToken.trim(),
    getRefreshCookieOptions(),
  );
}

/*
 * Elimina la cookie del Refresh Token
 * durante el cierre de sesión.
 *
 * Removes the Refresh Token cookie
 * during sign-out.
 */
export function clearRefreshTokenCookie(
  response,
) {
  const {
    maxAge,
    ...clearCookieOptions
  } = getRefreshCookieOptions();

  response.clearCookie(
    env.refreshTokenCookieName,
    clearCookieOptions,
  );
}