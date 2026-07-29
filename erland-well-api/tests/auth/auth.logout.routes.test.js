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
 * Simula todos los controladores que importa
 * auth.routes.js.
 *
 * Mocks every controller imported
 * by auth.routes.js.
 */

vi.mock(
  "../../src/modules/auth/auth.controller.js",
  () => ({
    registerController: vi.fn(),
    loginController: vi.fn(),
    refreshController: vi.fn(),

    logoutController: vi.fn(
      (requestObject, response) =>
        response
          .status(204)
          .send(),
    ),
    meController: vi.fn(),
  }),
);

import { env } from "../../src/config/env.js";

import {
  logoutController,
  meController,
} from "../../src/modules/auth/auth.controller.js";

import authRouter from "../../src/modules/auth/auth.routes.js";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";

/*
 * Crea una aplicación Express aislada
 * para probar la ruta de logout.
 *
 * Creates an isolated Express application
 * for testing the logout route.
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
 * para cerrar la sesión.
 *
 * Tests for the route used
 * to sign the user out.
 */
describe("POST /api/auth/logout", () => {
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
   * llegue al controlador.
   *
   * Checks that the Refresh Token cookie
   * reaches the controller.
   */
  it(
    "passes the refresh cookie to the controller",
    async () => {
      const response = await request(
        createTestApp(),
      )
        .post("/api/auth/logout")
        .set(
          "Cookie",
          `${env.refreshTokenCookieName}=current-refresh-token`,
        )
        .send();

      expect(
        response.statusCode,
      ).toBe(204);

      expect(
        logoutController,
      ).toHaveBeenCalledTimes(1);

      const controllerRequest =
        logoutController.mock.calls[0][0];

      expect(
        controllerRequest.cookies,
      ).toEqual({
        [env.refreshTokenCookieName]:
          "current-refresh-token",
      });

      expect(response.body).toEqual({});
    },
  );

  /*
   * El logout debe funcionar aunque
   * la cookie no esté presente.
   *
   * Sign-out must work even when
   * the cookie is not present.
   */
  it(
    "accepts logout without a refresh cookie",
    async () => {
      const response = await request(
        createTestApp(),
      )
        .post("/api/auth/logout")
        .send();

      expect(
        response.statusCode,
      ).toBe(204);

      expect(
        logoutController,
      ).toHaveBeenCalledTimes(1);

      const controllerRequest =
        logoutController.mock.calls[0][0];

      expect(
        controllerRequest.cookies,
      ).toEqual({});
    },
  );

  /*
   * Comprueba que los errores del controlador
   * lleguen al middleware global.
   *
   * Checks that controller errors reach
   * the global middleware.
   */
  it(
    "forwards controller errors to the error handler",
    async () => {
      logoutController
        .mockImplementationOnce(
          (
            requestObject,
            response,
            next,
          ) =>
            next(
              Object.assign(
                new Error(
                  "Logout failed.",
                ),
                {
                  statusCode: 500,

                  code:
                    "LOGOUT_FAILED",
                },
              ),
            ),
        );

      const response = await request(
        createTestApp(),
      )
        .post("/api/auth/logout")
        .send();

      expect(
        response.statusCode,
      ).toBe(500);

      expect(response.body).toEqual({
        status: "error",

        code:
          "LOGOUT_FAILED",

        message:
          "Logout failed.",
      });

      expect(
        logoutController,
      ).toHaveBeenCalledTimes(1);
    },
  );
});