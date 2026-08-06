/*
 * Estados posibles de la sesión
 * de autenticación del Viewer.
 *
 * Possible authentication session
 * states in the Viewer.
 */
export const AUTH_SESSION_STATUS = {
  /*
   * Se está comprobando si existe una
   * sesión persistente mediante la cookie.
   *
   * The Viewer is checking whether a
   * persistent cookie session exists.
   */
  RESTORING:
    "restoring",

  /*
   * No existe una sesión autenticada.
   *
   * No authenticated session exists.
   */
  ANONYMOUS:
    "anonymous",

  /*
   * Se están comprobando las credenciales.
   *
   * The credentials are being checked.
   */
  AUTHENTICATING:
    "authenticating",

  /*
   * El usuario está autenticado.
   *
   * The user is authenticated.
   */
  AUTHENTICATED:
    "authenticated",

  /*
   * Se está cerrando la sesión actual.
   *
   * The current session is being closed.
   */
  SIGNING_OUT:
    "signing-out",
};

/*
 * Estado inicial utilizado mientras
 * se intenta restaurar la sesión.
 *
 * Initial state used while attempting
 * to restore the session.
 */
export const INITIAL_AUTH_SESSION = {
  status:
    AUTH_SESSION_STATUS.RESTORING,

  user:
    null,

  accessToken:
    null,

  error:
    null,
};

/*
 * Comprueba si la sesión contiene un
 * usuario y Access Token válidos.
 *
 * Checks whether the session contains
 * a valid user and Access Token.
 */
export function isAuthenticatedSession(
  session,
) {
  return (
    session?.status ===
      AUTH_SESSION_STATUS.AUTHENTICATED &&
    Boolean(session?.user) &&
    typeof session?.accessToken ===
      "string" &&
    session.accessToken.length > 0
  );
}