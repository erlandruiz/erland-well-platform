import express from "express";
import { Types } from "mongoose";
import request from "supertest";

import {
  describe,
  expect,
  it,
} from "vitest";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";



import {
  authenticate,
} from "../../src/middleware/authenticate.middleware.js";

import {
  createAccessToken,
  createRefreshToken,
} from "../../src/modules/auth/token.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Genera un ObjectId válido convertido
 * a cadena de texto.
 *
 * Generates a valid ObjectId converted
 * to a string.
 */
function createObjectIdString() {
  return new Types.ObjectId().toString();
}

/*
 * Crea una aplicación Express aislada
 * con una ruta protegida.
 *
 * Creates an isolated Express application
 * with a protected route.
 */
function createTestApp() {
  const app = express();

  app.get(
    "/private",
    authenticate,
    (requestObject, response) =>
      response.status(200).json({
        status: "success",

        data: {
          auth: requestObject.auth,
        },
      }),
  );

  app.use(errorHandler);

  return app;
}

/*
 * Pruebas del middleware encargado
 * de verificar el Access Token.
 *
 * Tests for the middleware responsible
 * for verifying the Access Token.
 */
describe("authenticate middleware", () => {
  /*
   * Comprueba que un Access Token válido
   * permita acceder a la ruta protegida.
   *
   * Checks that a valid Access Token
   * allows access to the protected route.
   */
  it(
    "allows access with a valid access token",
    async () => {
      const userId =
        createObjectIdString();

      const companyId =
        createObjectIdString();

      const accessToken =
        createAccessToken({
          userId,
          role:
            USER_ROLES.ENGINEER,
          companyId,
        });

      const response = await request(
        createTestApp(),
      )
        .get("/private")
        .set(
          "Authorization",
          `Bearer ${accessToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(200);

      expect(response.body).toEqual({
        status: "success",

        data: {
          auth: {
            userId,
            role:
              USER_ROLES.ENGINEER,
            companyId,
          },
        },
      });
    },
  );

  /*
   * Comprueba que companyId pueda ser null.
   *
   * Checks that companyId can be null.
   */
  it(
    "allows an authenticated user without a company",
    async () => {
      const userId =
        createObjectIdString();

      const accessToken =
        createAccessToken({
          userId,
          role:
            USER_ROLES.OWNER,
        });

      const response = await request(
        createTestApp(),
      )
        .get("/private")
        .set(
          "Authorization",
          `Bearer ${accessToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(200);

      expect(
        response.body.data.auth,
      ).toEqual({
        userId,
        role:
          USER_ROLES.OWNER,
        companyId: null,
      });
    },
  );

  /*
   * Comprueba que el encabezado Authorization
   * sea obligatorio.
   *
   * Checks that the Authorization header
   * is required.
   */
  it(
    "rejects a missing authorization header",
    async () => {
      const response = await request(
        createTestApp(),
      ).get("/private");

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body).toEqual({
        status: "error",

        code:
          "AUTHENTICATION_REQUIRED",

        message:
          "A valid access token is required.",
      });
    },
  );

  /*
   * Comprueba que solamente se acepte
   * el formato Bearer.
   *
   * Checks that only the Bearer
   * format is accepted.
   */
  it(
    "rejects an invalid authorization format",
    async () => {
      const accessToken =
        createAccessToken({
          userId:
            createObjectIdString(),

          role:
            USER_ROLES.VIEWER,
        });

      const response = await request(
        createTestApp(),
      )
        .get("/private")
        .set(
          "Authorization",
          `Token ${accessToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body.code).toBe(
        "AUTHENTICATION_REQUIRED",
      );
    },
  );

  /*
   * Comprueba que un Refresh Token no pueda
   * utilizarse para acceder a rutas privadas.
   *
   * Checks that a Refresh Token cannot
   * be used to access private routes.
   */
  it(
    "rejects a refresh token used as an access token",
    async () => {
      const refreshToken =
        createRefreshToken({
          userId:
            createObjectIdString(),

          sessionId:
            createObjectIdString(),
        });

      const response = await request(
        createTestApp(),
      )
        .get("/private")
        .set(
          "Authorization",
          `Bearer ${refreshToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body.code).toBe(
        "AUTHENTICATION_REQUIRED",
      );
    },
  );

  /*
   * Comprueba que un token alterado
   * sea rechazado.
   *
   * Checks that a modified token
   * is rejected.
   */
  it(
    "rejects a modified access token",
    async () => {
      const accessToken =
        createAccessToken({
          userId:
            createObjectIdString(),

          role:
            USER_ROLES.VIEWER,
        });

      const modifiedToken =
        `${accessToken.slice(0, -1)}x`;

      const response = await request(
        createTestApp(),
      )
        .get("/private")
        .set(
          "Authorization",
          `Bearer ${modifiedToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body.code).toBe(
        "AUTHENTICATION_REQUIRED",
      );
    },
  );

  /*
   * Comprueba que un token firmado con una
   * estructura interna inválida sea rechazado.
   *
   * Checks that a signed token with an invalid
   * internal structure is rejected.
   */
  it(
    "rejects an access token with an invalid payload",
    async () => {
      const accessToken =
        createAccessToken({
          userId:
            "invalid-user-id",

          role:
            "administrator",

          companyId:
            "invalid-company-id",
        });

      const response = await request(
        createTestApp(),
      )
        .get("/private")
        .set(
          "Authorization",
          `Bearer ${accessToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body).toEqual({
        status: "error",

        code:
          "AUTHENTICATION_REQUIRED",

        message:
          "A valid access token is required.",
      });
    },
  );
});