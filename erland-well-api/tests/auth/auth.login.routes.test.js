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

    loginController: vi.fn(
      (requestObject, response) =>
        response.status(200).json({
          status: "success",

          data: {
            receivedBody:
              requestObject.body,
          },
        }),
    ),

    /*
     * Debe existir porque auth.routes.js
     * registra también la ruta /refresh.
     *
     * It must exist because auth.routes.js
     * also registers the /refresh route.
     */
    refreshController: vi.fn(),
    logoutController: vi.fn(),
    meController: vi.fn(),
  }),
);



import {
  loginController,
  logoutController,
  meController,
} from "../../src/modules/auth/auth.controller.js";

import authRouter from "../../src/modules/auth/auth.routes.js";

import {
  errorHandler,
} from "../../src/middleware/error.middleware.js";

/*
 * Crea una aplicación Express aislada
 * para probar las rutas de autenticación.
 *
 * Creates an isolated Express application
 * for testing the authentication routes.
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
 * Pruebas de la ruta de inicio de sesión.
 *
 * Sign-in route tests.
 */
describe("POST /api/auth/login", () => {
  /*
   * Limpia el historial de los mocks
   * antes de cada prueba.
   *
   * Clears the mock history
   * before each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba que las credenciales válidas
   * lleguen al controlador.
   *
   * Checks that valid credentials
   * reach the controller.
   */
  it(
    "passes valid login credentials to the controller",
    async () => {
      const app = createTestApp();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email:
            "  ERLAND@EXAMPLE.COM  ",

          password:
            "CorrectPassword123!",
        });

      expect(
        response.statusCode,
      ).toBe(200);

      expect(
        loginController,
      ).toHaveBeenCalledTimes(1);

      /*
       * El correo debe llegar normalizado
       * por loginSchema.
       *
       * The email must reach the controller
       * normalized by loginSchema.
       */
      const controllerRequest =
        loginController.mock.calls[0][0];

      expect(
        controllerRequest.body,
      ).toEqual({
        email:
          "erland@example.com",

        password:
          "CorrectPassword123!",
      });

      expect(response.body).toEqual({
        status: "success",

        data: {
          receivedBody: {
            email:
              "erland@example.com",

            password:
              "CorrectPassword123!",
          },
        },
      });
    },
  );

  /*
   * Comprueba que una contraseña histórica
   * no vacía pueda llegar al controlador.
   *
   * Checks that a non-empty historical password
   * can reach the controller.
   */
  it(
    "accepts a non-empty historical password",
    async () => {
      const app = createTestApp();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email:
            "erland@example.com",

          password:
            "old-password",
        });

      expect(
        response.statusCode,
      ).toBe(200);

      expect(
        loginController,
      ).toHaveBeenCalledTimes(1);

      const controllerRequest =
        loginController.mock.calls[0][0];

      expect(
        controllerRequest.body.password,
      ).toBe("old-password");
    },
  );

  /*
   * Comprueba que las credenciales inválidas
   * sean rechazadas antes del controlador.
   *
   * Checks that invalid credentials are
   * rejected before the controller.
   */
  it(
    "rejects invalid login credentials",
    async () => {
      const app = createTestApp();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "invalid-email",
          password: "",
        });

      expect(
        response.statusCode,
      ).toBe(422);

      expect(response.body.status).toBe(
        "error",
      );

      expect(response.body.code).toBe(
        "VALIDATION_ERROR",
      );

      expect(response.body.message).toBe(
        "The request body contains invalid data.",
      );

      expect(
        response.body.details,
      ).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "email",

            message:
              "Email must be a valid email address.",
          }),

          expect.objectContaining({
            field: "password",

            message:
              "Password is required.",
          }),
        ]),
      );

      expect(
        loginController,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que no se permitan campos
   * adicionales durante el login.
   *
   * Checks that additional fields are not
   * allowed during sign-in.
   */
  it(
    "rejects unknown login fields",
    async () => {
      const app = createTestApp();

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email:
            "erland@example.com",

          password:
            "CorrectPassword123!",

          role: "owner",
        });

      expect(
        response.statusCode,
      ).toBe(422);

      expect(
        response.body.details,
      ).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "body",

            validationCode:
              "unrecognized_keys",
          }),
        ]),
      );

      expect(
        loginController,
      ).not.toHaveBeenCalled();
    },
  );
});