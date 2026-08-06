import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getApiHealth,
} from "../api/healthApi.js";

/*
 * Estados posibles de la conexión
 * con Erland Well API.
 *
 * Possible connection states
 * with Erland Well API.
 */
export const API_HEALTH_STATUS = {
  CHECKING:
    "checking",

  ONLINE:
    "online",

  OFFLINE:
    "offline",
};

/*
 * Estado inicial de la consulta.
 *
 * Initial health-check state.
 */
const INITIAL_API_HEALTH_STATE = {
  status:
    API_HEALTH_STATUS.CHECKING,

  data:
    null,

  error:
    null,
};

/*
 * Consulta y mantiene el estado de
 * conexión con Erland Well API.
 *
 * Checks and maintains the connection
 * state with Erland Well API.
 */
export function useApiHealth() {
  const [
    apiHealth,
    setApiHealth,
  ] = useState(
    INITIAL_API_HEALTH_STATE,
  );

  /*
   * Conserva la consulta activa para poder
   * cancelarla al desmontar el componente
   * o al iniciar una nueva consulta.
   *
   * Keeps the active request so it can
   * be cancelled when the component unmounts
   * or when a new request begins.
   */
  const abortControllerRef =
    useRef(null);

  /*
   * Ejecuta una nueva comprobación
   * del endpoint GET /health.
   *
   * Performs a new check
   * of the GET /health endpoint.
   */
  const refreshApiHealth =
    useCallback(async () => {
      /*
       * Cancela cualquier consulta anterior
       * que todavía se encuentre activa.
       *
       * Cancels any previous request
       * that is still active.
       */
      abortControllerRef.current
        ?.abort();

      const abortController =
        new AbortController();

      abortControllerRef.current =
        abortController;

      setApiHealth((currentState) => ({
        ...currentState,

        status:
          API_HEALTH_STATUS.CHECKING,

        error:
          null,
      }));

      try {
        const data =
          await getApiHealth({
            signal:
              abortController.signal,
          });

        /*
         * Evita que una consulta anterior
         * sobrescriba una respuesta más reciente.
         *
         * Prevents an older request from
         * overwriting a newer response.
         */
        if (
          abortControllerRef.current !==
          abortController
        ) {
          return;
        }

        setApiHealth({
          status:
            API_HEALTH_STATUS.ONLINE,

          data,

          error:
            null,
        });
      } catch (error) {
        /*
         * AbortError representa una cancelación
         * intencional, no una API desconectada.
         *
         * AbortError represents an intentional
         * cancellation, not an unavailable API.
         */
        if (
          error?.name ===
          "AbortError"
        ) {
          return;
        }

        if (
          abortControllerRef.current !==
          abortController
        ) {
          return;
        }

        setApiHealth({
          status:
            API_HEALTH_STATUS.OFFLINE,

          data:
            null,

          error,
        });
      }
    }, []);

  useEffect(() => {
  /*
   * Aplaza la consulta inicial al siguiente
   * ciclo para evitar una actualización
   * síncrona de estado dentro del efecto.
   *
   * Defers the initial request to the next
   * cycle to avoid a synchronous state
   * update inside the effect.
   */
  const timeoutId =
    window.setTimeout(() => {
      refreshApiHealth();
    }, 0);

  return () => {
    /*
     * Cancela tanto la consulta programada
     * como cualquier solicitud HTTP activa.
     *
     * Cancels both the scheduled check
     * and any active HTTP request.
     */
    window.clearTimeout(
      timeoutId,
    );

    abortControllerRef.current
      ?.abort();
  };
}, [
  refreshApiHealth,
]);

  return {
    status:
      apiHealth.status,

    data:
      apiHealth.data,

    error:
      apiHealth.error,

    refreshApiHealth,
  };
}