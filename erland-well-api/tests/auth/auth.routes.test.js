import express from "express";
import request from "supertest";

import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula los controladores que todavía
 * utiliza el router de autenticación.
 *
 * Mocks the controllers still used
 * by the authentication router.
 */
vi.mock(
  "../../src/modules/auth/auth.controller.js",
  () => ({
    loginController: vi.fn(),
    refreshController: vi.fn(),
    logoutController: vi.fn(),
    meController: vi.fn(),
  }),
);

import authRouter from "../../src/modules/auth/auth.routes.js";

/*
 * Crea una aplicación Express aislada
 * para probar las rutas del módulo auth.
 *
 * Creates an isolated Express application
 * for testing the auth module routes.
 */
function createTestApp() {
  const app = express();

  app.use(express.json());

  app.use(
    "/api/auth",
    authRouter,
  );

  return app;
}

describe(
  "Auth routes",
  () => {
    /*
     * Comprueba que el registro público
     * ya no esté disponible.
     *
     * Checks that public registration
     * is no longer available.
     */
    it(
      "does not expose the public registration route",
      async () => {
        const app = createTestApp();

        const response = await request(app)
          .post("/api/auth/register")
          .send({
            name: "Erland Ruiz",
            email: "erland@example.com",
            password:
              "SecurePassword123!",
          });

        expect(
          response.statusCode,
        ).toBe(404);
      },
    );
  },
);