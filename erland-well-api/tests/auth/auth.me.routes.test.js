import express from "express";
import { Types } from "mongoose";
import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula todos los controladores importados
 * actualmente por auth.routes.js.
 *
 * Mocks all controllers currently imported
 * by auth.routes.js.
 */
vi.mock(
  "../../src/modules/auth/auth.controller.js",
  () => ({
    registerController: vi.fn(),
    loginController: vi.fn(),
    refreshController: vi.fn(),
    logoutController: vi.fn(),

    meController: vi.fn(
      (requestObject, response) =>
        response.status(200).json({
          status: "success",

          data: {
            auth: requestObject.auth,
          },
        }),
    ),
  }),
);

import {
  meController,
} from "../../src/modules/auth/auth.controller.js";

import authRouter from "../../src/modules/auth/auth.routes.js";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";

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
 * para probar la ruta /me.
 *
 * Creates an isolated Express application
 * for testing the /me route.
 */
function createTestApp() {
  const app = express();

  app.use(express.json());

  app.use(
    "/api/auth",
    authRouter,
  );

  app.use(errorHandler);

  return app;
}

/*
 * Pruebas de la ruta que devuelve
 * al usuario autenticado actual.
 *
 * Tests for the route that returns
 * the current authenticated user.
 */
describe("GET /api/auth/me", () => {
  /*
   * Limpia el historial de los mocks
   * antes de cada prueba.
   *
   * Clears mock history
   * before each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba que un Access Token válido
   * permita llegar al controlador.
   *
   * Checks that a valid Access Token
   * allows the request to reach the controller.
   */
  it(
    "passes authenticated identity to the controller",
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
        .get("/api/auth/me")
        .set(
          "Authorization",
          `Bearer ${accessToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(200);

      expect(
        meController,
      ).toHaveBeenCalledTimes(1);

      const controllerRequest =
        meController.mock.calls[0][0];

      expect(
        controllerRequest.auth,
      ).toEqual({
        userId,

        role:
          USER_ROLES.ENGINEER,

        companyId,
      });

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
   * Comprueba que una solicitud sin
   * Access Token sea rechazada.
   *
   * Checks that a request without
   * an Access Token is rejected.
   */
  it(
    "returns HTTP 401 when the access token is missing",
    async () => {
      const response = await request(
        createTestApp(),
      ).get("/api/auth/me");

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

      expect(
        meController,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que un Refresh Token no pueda
   * utilizarse para acceder a /me.
   *
   * Checks that a Refresh Token cannot
   * be used to access /me.
   */
  it(
    "rejects a refresh token used as authorization",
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
        .get("/api/auth/me")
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

      expect(
        meController,
      ).not.toHaveBeenCalled();
    },
  );
});