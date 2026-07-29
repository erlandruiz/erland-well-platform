import { USER_ROLES } from "../users/user.constants.js";

/*
 * Estados posibles de una invitación.
 *
 * Possible invitation statuses.
 */
export const INVITATION_STATUSES = Object.freeze({
  PENDING: "pending",
  ACCEPTED: "accepted",
  REVOKED: "revoked",
  EXPIRED: "expired",
});

/*
 * Lista de estados permitidos.
 *
 * List of allowed statuses.
 */
export const INVITATION_STATUS_VALUES = Object.freeze(
  Object.values(INVITATION_STATUSES),
);

/*
 * Roles que un owner puede asignar
 * mediante una invitación.
 *
 * Roles that an owner can assign
 * through an invitation.
 *
 * El rol owner no puede otorgarse
 * desde una invitación normal.
 *
 * The owner role cannot be granted
 * through a regular invitation.
 */
export const INVITABLE_USER_ROLES = Object.freeze([
  USER_ROLES.ENGINEER,
  USER_ROLES.VIEWER,
]);

//   Una invitación puede estar:
// pending, accepted, revoked o expired

// Una invitación normal solo puede crear:
// engineer o viewer
