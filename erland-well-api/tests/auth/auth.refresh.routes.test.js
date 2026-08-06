import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula los controladores antes de importar
 * las rutas de autenticación.
 *
 * Mocks the controllers before importing
 * the authentication routes.
 */
vi.mock(
  "../../src/modules/auth/auth.controller.js",
  () => ({
    registerController: vi.fn(),
    loginController: vi.fn(),

    refreshController: vi.fn(
      (requestObject, response) =>
        response.status(200).json({
          status: "success",

          data: {
            receivedCookies:
              requestObject.cookies,
          },
        }),
    ),
    logoutController: vi.fn(),
    meController: vi.fn(),
  }),
);

import { env } from "../../src/config/env.js";

import {
  logoutController,
  meController,
  refreshController,
} from "../../src/modules/auth/auth.controller.js";

import authRouter from "../../src/modules/auth/auth.routes.js";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";

/*
 * Crea una aplicación Express aislada
 * para probar la ruta de renovación.
 *
 * Creates an isolated Express application
 * for testing the refresh route.
 */
function createTestApp() {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  app.use(
    "/api/auth",
    authRouter,
  );

  app.use(errorHandler);

  return app;
}

/*
 * Pruebas de la ruta utilizada
 * para renovar la sesión.
 *
 * Tests for the route used
 * to refresh the session.
 */
describe("POST /api/auth/refresh", () => {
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
   * Comprueba que la cookie del Refresh Token
   * llegue correctamente al controlador.
   *
   * Checks that the Refresh Token cookie
   * correctly reaches the controller.
   */
  it(
    "passes the refresh cookie to the controller",
    async () => {
      const response = await request(
        createTestApp(),
      )
        .post("/api/auth/refresh")
        .set(
          "Cookie",
          `${env.refreshTokenCookieName}=current-refresh-token`,
        )
        .send();

      expect(
        response.statusCode,
      ).toBe(200);

      expect(
        refreshController,
      ).toHaveBeenCalledTimes(1);

      const controllerRequest =
        refreshController.mock.calls[0][0];

      expect(
        controllerRequest.cookies,
      ).toEqual({
        [env.refreshTokenCookieName]:
          "current-refresh-token",
      });

      expect(response.body).toEqual({
        status: "success",

        data: {
          receivedCookies: {
            [env.refreshTokenCookieName]:
              "current-refresh-token",
          },
        },
      });
    },
  );

  /*
   * Comprueba que la ruta no requiera
   * un cuerpo JSON.
   *
   * Checks that the route does not require
   * a JSON request body.
   */
  it(
    "accepts a request without a JSON body",
    async () => {
      const response = await request(
        createTestApp(),
      )
        .post("/api/auth/refresh")
        .set(
          "Cookie",
          `${env.refreshTokenCookieName}=current-refresh-token`,
        );

      expect(
        response.statusCode,
      ).toBe(200);

      expect(
        refreshController,
      ).toHaveBeenCalledTimes(1);
    },
  );

  /*
   * Comprueba que un error producido
   * por el controlador llegue al
   * middleware global.
   *
   * Checks that an error produced
   * by the controller reaches the
   * global middleware.
   */
  it(
    "forwards controller errors to the error handler",
    async () => {
      refreshController
        .mockImplementationOnce(
          (
            requestObject,
            response,
            next,
          ) =>
            next(
              Object.assign(
                new Error(
                  "Refresh failed.",
                ),
                {
                  statusCode: 401,

                  code:
                    "INVALID_REFRESH_TOKEN",
                },
              ),
            ),
        );

      const response = await request(
        createTestApp(),
      )
        .post("/api/auth/refresh")
        .send();

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body).toEqual({
        status: "error",

        code:
          "INVALID_REFRESH_TOKEN",

        message:
          "Refresh failed.",
      });

      expect(
        refreshController,
      ).toHaveBeenCalledTimes(1);
    },
  );
});

// La ruta no utiliza validateBody() porque el Refresh Token llega mediante la cookie, no dentro de request.body.