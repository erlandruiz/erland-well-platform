import {
  AUTH_SESSION_STATUS,
} from "../../auth/authSession.js";

import "./UserSession.css"

/*
 * Muestra la identidad del usuario autenticado
 * y permite cerrar la sesión actual.
 *
 * Displays the authenticated user's identity
 * and allows signing out of the current session.
 */
function UserSession({
  user,
  status,
  onSignOut,
  translations,
}) {
  const isSigningOut =
    status ===
    AUTH_SESSION_STATUS.SIGNING_OUT;

  /*
   * Utiliza la inicial del nombre como
   * identificador visual del usuario.
   *
   * Uses the first letter of the name
   * as the user's visual identifier.
   */
  const userInitial =
    typeof user?.name === "string" &&
    user.name.length > 0
      ? user.name
          .trim()
          .charAt(0)
          .toUpperCase()
      : "?";

  return (
    <div className="user-session">
      <span
        className="user-session__avatar"
        aria-hidden="true"
      >
        {userInitial}
      </span>

      <div className="user-session__identity">
        <small className="user-session__label">
          {translations.signedInAs}
        </small>

        <strong className="user-session__name">
          {user?.name}
        </strong>

        <span className="user-session__email">
          {user?.email}
        </span>
      </div>

      <button
        type="button"
        className="user-session__sign-out"
        disabled={isSigningOut}
        onClick={onSignOut}
      >
        {isSigningOut
          ? translations.signingOut
          : translations.signOut}
      </button>
    </div>
  );
}

export default UserSession;