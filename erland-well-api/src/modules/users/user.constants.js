/*
 * Roles disponibles para los usuarios
 * de Erland Well Platform.
 *
 * Available roles for Erland Well Platform
 * users.
 */
export const USER_ROLES = Object.freeze({
  OWNER: "owner",
  ENGINEER: "engineer",
  VIEWER: "viewer",
});

/*
 * Lista de valores permitidos",
  VIEWER: "viewer",
});

/*
 * Lista de.
 *
 * Será utilizada por Mongoose, Zod
 * y los middlewares de autorización.
 *
 * List of allowed values.
 *
 * It will be used by Mongoose, Zod,
 * and authorization middleware.
 */
export const USER_ROLE_VALUES =
  Object.freeze(
    Object.values(USER_ROLES),
  );


//   Los roles representan:
//   owner
// → administra compañía, usuarios y proyectos

// engineer
// → crea y modifica pozos y surveys

// viewer
// → solamente consulta información