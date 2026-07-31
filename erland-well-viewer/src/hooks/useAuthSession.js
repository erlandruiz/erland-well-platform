import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getAuthenticatedUser,
  login,
  logout,
  refreshSession,
} from "../api/authApi.js";

import {
  AUTH_SESSION_STATUS,
  INITIAL_AUTH_SESSION,
  isAuthenticatedSession,
} from "../auth/authSession.js";

/*
 * Crea un estado de sesión anónima.
 *
 * Creates an anonymous session state.
 */
function createAnonymousSession(
  error =
    null,
) {
  return {
    status:
      AUTH_SESSION_STATUS.ANONYMOUS,

    user:
      null,

    accessToken:
      null,

    error,
  };
}

/*
 * Extrae y valida el Access Token
 * recibido desde la API.
 *
 * Extracts and validates the Access Token
 * received from the API.
 */
function getAccessToken(
  response,
) {
  const accessToken =
    response?.data?.accessToken;

  if (
    typeof accessToken !==
      "string" ||
    accessToken.length === 0
  ) {
    throw new Error(
      "Erland Well API returned an invalid Access Token.",
    );
  }

  return accessToken;
}

/*
 * Extrae y valida el usuario público
 * recibido desde la API.
 *
 * Extracts and validates the public user
 * received from the API.
 */
function getPublicUser(
  response,
) {
  const user =
    response?.data?.user;

  if (
    !user ||
    typeof user !==
      "object"
  ) {
    throw new Error(
      "Erland Well API returned an invalid user.",
    );
  }

  return user;
}

/*
 * Controla la autenticación y mantiene el
 * Access Token solamente en memoria.
 *
 * Controls authentication and keeps the
 * Access Token only in memory.
 */
export function useAuthSession() {
  const [
    session,
    setSession,
  ] = useState(
    INITIAL_AUTH_SESSION,
  );

  /*
   * Conserva la solicitud activa para
   * cancelar operaciones anteriores.
   *
   * Keeps the active request so previous
   * operations can be cancelled.
   */
  const abortControllerRef =
    useRef(null);

  /*
   * Inicia una nueva operación y cancela
   * cualquier operación anterior.
   *
   * Starts a new operation and cancels
   * any previous operation.
   */
  const createRequestController =
    useCallback(() => {
      abortControllerRef.current
        ?.abort();

      const abortController =
        new AbortController();

      abortControllerRef.current =
        abortController;

      return abortController;
    }, []);

  /*
   * Restaura una sesión utilizando la cookie
   * HttpOnly del Refresh Token.
   *
   * Restores a session using the Refresh Token
   * HttpOnly cookie.
   */
  const restoreSession =
    useCallback(async () => {
      const abortController =
        createRequestController();

      setSession({
        ...INITIAL_AUTH_SESSION,
      });

      try {
        /*
         * Solicita un Access Token nuevo
         * mediante la cookie HttpOnly.
         *
         * Requests a new Access Token
         * through the HttpOnly cookie.
         */
        const refreshResponse =
          await refreshSession({
            signal:
              abortController.signal,
          });

        const accessToken =
          getAccessToken(
            refreshResponse,
          );

        /*
         * Comprueba que el usuario continúe
         * activo y disponible.
         *
         * Confirms that the user remains
         * active and available.
         */
        const userResponse =
          await getAuthenticatedUser({
            accessToken,

            signal:
              abortController.signal,
          });

        const user =
          getPublicUser(
            userResponse,
          );

        /*
         * Evita que una operación anterior
         * sobrescriba un estado más reciente.
         *
         * Prevents an older operation from
         * overwriting a newer state.
         */
        if (
          abortControllerRef.current !==
          abortController
        ) {
          return false;
        }

        setSession({
          status:
            AUTH_SESSION_STATUS.AUTHENTICATED,

          user,

          accessToken,

          error:
            null,
        });

        return true;
      } catch (error) {
        if (
          error?.name ===
          "AbortError"
        ) {
          return false;
        }

        if (
          abortControllerRef.current !==
          abortController
        ) {
          return false;
        }

        /*
         * HTTP 401 durante la restauración
         * significa que no existe una sesión.
         *
         * HTTP 401 during restoration means
         * that no session exists.
         */
        const isMissingSession =
          error?.statusCode ===
          401;

        setSession(
          createAnonymousSession(
            isMissingSession
              ? null
              : error,
          ),
        );

        return false;
      }
    }, [
      createRequestController,
    ]);

  /*
   * Inicia sesión con correo y contraseña.
   *
   * Signs in with email and password.
   */
  const signIn =
    useCallback(
      async ({
        email,
        password,
      }) => {
        const abortController =
          createRequestController();

        setSession({
          status:
            AUTH_SESSION_STATUS.AUTHENTICATING,

          user:
            null,

          accessToken:
            null,

          error:
            null,
        });

        try {
          const loginResponse =
            await login({
              email,
              password,

              signal:
                abortController.signal,
            });

          const user =
            getPublicUser(
              loginResponse,
            );

          const accessToken =
            getAccessToken(
              loginResponse,
            );

          if (
            abortControllerRef.current !==
            abortController
          ) {
            return {
              success:
                false,

              error:
                null,
            };
          }

          setSession({
            status:
              AUTH_SESSION_STATUS.AUTHENTICATED,

            user,

            accessToken,

            error:
              null,
          });

          return {
            success:
              true,

            user,
          };
        } catch (error) {
          if (
            error?.name ===
            "AbortError"
          ) {
            return {
              success:
                false,

              error:
                null,
            };
          }

          if (
            abortControllerRef.current !==
            abortController
          ) {
            return {
              success:
                false,

              error:
                null,
            };
          }

          setSession(
            createAnonymousSession(
              error,
            ),
          );

          return {
            success:
              false,

            error,
          };
        }
      },
      [
        createRequestController,
      ],
    );

  /*
   * Cierra la sesión en la API y elimina
   * el Access Token almacenado en memoria.
   *
   * Signs out through the API and removes
   * the Access Token stored in memory.
   */
  const signOut =
    useCallback(async () => {
      const abortController =
        createRequestController();

      setSession((currentSession) => ({
        ...currentSession,

        status:
          AUTH_SESSION_STATUS.SIGNING_OUT,

        error:
          null,
      }));

      let signOutError =
        null;

      try {
        await logout({
          signal:
            abortController.signal,
        });
      } catch (error) {
        if (
          error?.name ===
          "AbortError"
        ) {
          return {
            success:
              false,

            error:
              null,
          };
        }

        signOutError =
          error;
      }

      if (
        abortControllerRef.current !==
        abortController
      ) {
        return {
          success:
            false,

          error:
            null,
        };
      }

      /*
       * El Access Token se elimina localmente
       * incluso si la API no pudo responder.
       *
       * The Access Token is removed locally
       * even if the API could not respond.
       */
      setSession(
        createAnonymousSession(
          signOutError,
        ),
      );

      return {
        success:
          signOutError === null,

        error:
          signOutError,
      };
    }, [
      createRequestController,
    ]);

  /*
   * Intenta restaurar la sesión cuando
   * el Viewer se monta.
   *
   * Attempts to restore the session when
   * the Viewer mounts.
   */
  useEffect(() => {
    /*
     * Se aplaza la operación para evitar
     * setState síncrono dentro del efecto.
     *
     * The operation is deferred to avoid
     * synchronous setState inside the effect.
     */
    const timeoutId =
      window.setTimeout(() => {
        restoreSession();
      }, 0);

    return () => {
      window.clearTimeout(
        timeoutId,
      );

      abortControllerRef.current
        ?.abort();
    };
  }, [
    restoreSession,
  ]);

  return {
    status:
      session.status,

    user:
      session.user,

    accessToken:
      session.accessToken,

    error:
      session.error,

    isAuthenticated:
      isAuthenticatedSession(
        session,
      ),

    restoreSession,
    signIn,
    signOut,
  };
}


// Qué hará este hook

// Al abrir el Viewer:

// useAuthSession()
//       ↓
// POST /api/auth/refresh
//       ↓
// GET /api/auth/me
//       ↓
// Usuario autenticado o sesión anónima

// Durante el login:

// signIn()
//    ↓
// POST /api/auth/login
//    ↓
// user + accessToken

// Durante el cierre de sesión:

// signOut()
//    ↓
// POST /api/auth/logout
//    ↓
// Cookie eliminada
//    ↓
// Access Token eliminado de React