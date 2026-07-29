import express from "express";
import request from "supertest";

import {
  describe,
  expect,
  it,
} from "vitest";

import {
  authorize,
} from "../../src/middleware/authorize.middleware.js";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Crea una aplicación Express aislada
 * con una ruta protegida por roles.
 *
 * Creates an isolated Express application
 * with a role-protected route.
 */
function createTestApp({
  authenticatedRole,
  allowedRoles,
  includeAuthentication = true,
}) {
  const app = express();

  /*
   * Simula el resultado producido previamente
   * por el middleware authenticate.
   *
   * Mocks the result previously produced
   * by the authenticate middleware.
   */
  if (includeAuthentication) {
    app.use(
      (
        requestObject,
        response,
        next,
      ) => {
        requestObject.auth = {
          userId:
            "507f1f77bcf86cd799439011",

          role:
            authenticatedRole,

          companyId: null,
        };

        return next();
      },
    );
  }

  app.get(
    "/private",
    authorize(...allowedRoles),
    (requestObject, response) =>
      response.status(200).json({
        status: "success",

        data: {
          role:
            requestObject.auth.role,
        },
      }),
  );

  app.use(errorHandler);

  return app;
}

/*
 * Pruebas del middleware encargado
 * de autorizar usuarios según su rol.
 *
 * Tests for the middleware responsible
 * for authorizing users according to their role.
 */
describe("authorize middleware", () => {
  /*
   * Comprueba que owner pueda acceder
   * a una ruta exclusiva para owners.
   *
   * Checks that an owner can access
   * an owner-only route.
   */
  it(
    "allows an owner to access an owner route",
    async () => {
      const app = createTestApp({
        authenticatedRole:
          USER_ROLES.OWNER,

        allowedRoles: [
          USER_ROLES.OWNER,
        ],
      });

      const response = await request(app)
        .get("/private");

      expect(
        response.statusCode,
      ).toBe(200);

      expect(response.body).toEqual({
        status: "success",

        data: {
          role:
            USER_ROLES.OWNER,
        },
      });
    },
  );

  /*
   * Comprueba que una ruta pueda permitir
   * más de un rol.
   *
   * Checks that a route can allow
   * more than one role.
   */
  it(
    "allows an engineer when multiple roles are accepted",
    async () => {
      const app = createTestApp({
        authenticatedRole:
          USER_ROLES.ENGINEER,

        allowedRoles: [
          USER_ROLES.OWNER,
          USER_ROLES.ENGINEER,
        ],
      });

      const response = await request(app)
        .get("/private");

      expect(
        response.statusCode,
      ).toBe(200);

      expect(
        response.body.data.role,
      ).toBe(
        USER_ROLES.ENGINEER,
      );
    },
  );

  /*
   * Comprueba que un usuario autenticado
   * sea rechazado cuando su rol no está permitido.
   *
   * Checks that an authenticated user
   * is rejected when their role is not allowed.
   */
  it(
    "returns HTTP 403 when the role is not allowed",
    async () => {
      const app = createTestApp({
        authenticatedRole:
          USER_ROLES.VIEWER,

        allowedRoles: [
          USER_ROLES.OWNER,
          USER_ROLES.ENGINEER,
        ],
      });

      const response = await request(app)
        .get("/private");

      expect(
        response.statusCode,
      ).toBe(403);

      expect(response.body).toEqual({
        status: "error",

        code:
          "AUTHORIZATION_DENIED",

        message:
          "You do not have permission to access this resource.",
      });
    },
  );

  /*
   * Comprueba que authorize requiera
   * que authenticate se ejecute primero.
   *
   * Checks that authorize requires
   * authenticate to run first.
   */
  it(
    "returns HTTP 401 when authentication data is missing",
    async () => {
      const app = createTestApp({
        authenticatedRole:
          USER_ROLES.OWNER,

        allowedRoles: [
          USER_ROLES.OWNER,
        ],

        includeAuthentication:
          false,
      });

      const response = await request(app)
        .get("/private");

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body).toEqual({
        status: "error",

        code:
          "AUTHENTICATION_REQUIRED",

        message:
          "Authentication is required before authorization.",
      });
    },
  );

  /*
   * Comprueba que authorize no pueda
   * crearse sin roles permitidos.
   *
   * Checks that authorize cannot
   * be created without allowed roles.
   */
  it(
    "requires at least one allowed role",
    () => {
      expect(() =>
        authorize(),
      ).toThrow(
        "At least one allowed role is required.",
      );
    },
  );

  /*
   * Comprueba que no se acepten roles
   * inexistentes dentro del sistema.
   *
   * Checks that unsupported roles
   * are not accepted.
   */
  it(
    "rejects an unsupported allowed role",
    () => {
      expect(() =>
        authorize(
          "administrator",
        ),
      ).toThrow(
        "Unsupported role: administrator.",
      );
    },
  );
});