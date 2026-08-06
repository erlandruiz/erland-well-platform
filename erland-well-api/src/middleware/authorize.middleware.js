import {
  AppError,
} from "../errors/AppError.js";

import {
  USER_ROLE_VALUES,
} from "../modules/users/user.constants.js";

/*
 * Crea el error utilizado cuando un usuario
 * autenticado no tiene permiso para acceder.
 *
 * Creates the error used when an authenticated
 * user does not have permission to access.
 */
function createAuthorizationError() {
  return new AppError({
    message:
      "You do not have permission to access this resource.",

    statusCode: 403,

    code:
      "AUTHORIZATION_DENIED",
  });
}

/*
 * Crea el error utilizado cuando la identidad
 * autenticada no está disponible.
 *
 * Creates the error used when the authenticated
 * identity is not available.
 */
function createAuthenticationError() {
  return new AppError({
    message:
      "Authentication is required before authorization.",

    statusCode: 401,

    code:
      "AUTHENTICATION_REQUIRED",
  });
}

/*
 * Crea un middleware que permite acceder
 * únicamente a los roles indicados.
 *
 * Creates middleware that allows access
 * only to the specified roles.
 *
 * Ejemplo / Example:
 *
 * authorize(
 *   USER_ROLES.OWNER,
 *   USER_ROLES.ENGINEER,
 * )
 */
export function authorize(
  ...allowedRoles
) {
  /*
   * Evita crear un middleware sin roles.
   *
   * Prevents creating middleware
   * without any roles.
   */
  if (allowedRoles.length === 0) {
    throw new TypeError(
      "At least one allowed role is required.",
    );
  }

  /*
   * Comprueba que todos los roles indicados
   * existan dentro del sistema.
   *
   * Checks that every provided role
   * exists within the system.
   */
  const invalidRole =
    allowedRoles.find(
      (role) =>
        !USER_ROLE_VALUES.includes(role),
    );

  if (invalidRole !== undefined) {
    throw new TypeError(
      `Unsupported role: ${String(invalidRole)}.`,
    );
  }

  /*
   * Set permite comprobar los permisos
   * de forma clara y eficiente.
   *
   * Set allows permissions to be checked
   * clearly and efficiently.
   */
  const allowedRoleSet =
    new Set(allowedRoles);

  /*
   * Middleware real utilizado
   * por las rutas de Express.
   *
   * Actual middleware used
   * by Express routes.
   */
  return function authorizeMiddleware(
    request,
    response,
    next,
  ) {
    /*
     * authenticate debe ejecutarse antes.
     *
     * authenticate must run first.
     */
    if (
      !request.auth ||
      typeof request.auth.role !==
        "string"
    ) {
      return next(
        createAuthenticationError(),
      );
    }

    /*
     * El usuario está autenticado,
     * pero su rol no está autorizado.
     *
     * The user is authenticated,
     * but their role is not authorized.
     */
    if (
      !allowedRoleSet.has(
        request.auth.role,
      )
    ) {
      return next(
        createAuthorizationError(),
      );
    }

    return next();
  };
}

// authenticate
// → verifica el Access Token
// → crea request.auth

// authorize
// → lee request.auth.role
// → permite o rechaza el acceso