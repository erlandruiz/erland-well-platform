import {
  API_HEALTH_STATUS,
} from "../../hooks/useApiHealth.js";

import "./ApiStatus.css"

/*
 * Muestra el estado de conexión
 * con Erland Well API.
 *
 * Displays the connection status
 * with Erland Well API.
 */
function ApiStatus({
  status,
  version =
    null,

  onRetry,
  translations,
}) {
  const isChecking =
    status ===
    API_HEALTH_STATUS.CHECKING;

  const isOnline =
    status ===
    API_HEALTH_STATUS.ONLINE;

  const statusText =
    isChecking
      ? translations.apiChecking
      : isOnline
        ? translations.apiOnline
        : translations.apiOffline;

  /*
   * Define una clase específica para
   * cada estado de conexión.
   *
   * Defines a specific class for
   * each connection state.
   */
  const statusClassName = [
    "api-status",
    `api-status--${status}`,
  ].join(" ");

  return (
    <div
      className={statusClassName}
      role="status"
      aria-live="polite"
    >
      <span
        className="api-status__indicator"
        aria-hidden="true"
      />

      <span className="api-status__content">
        <span className="api-status__label">
          {statusText}
        </span>

        {isOnline && version && (
          <small className="api-status__version">
            API v{version}
          </small>
        )}
      </span>

      {!isChecking && !isOnline && (
        <button
          type="button"
          className="api-status__retry"
          title={
            translations
              .retryApiConnection
          }
          aria-label={
            translations
              .retryApiConnection
          }
          onClick={onRetry}
        >
          ↻
        </button>
      )}
    </div>
  );
}

export default ApiStatus;

// El componente representará estos estados:

// checking → Comprobando API
// online   → API conectada + versión
// offline  → API desconectada + botón ↻