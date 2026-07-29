import express from "express";
import request from "supertest";

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { AppError } from "../src/errors/AppError.js";

import {
  errorHandler,
} from "../src/middleware/error.middleware.js";



/*
 * Crea una aplicación Express aislada
 * exclusivamente para probar errores.
 *
 * Creates an isolated Express application
 * exclusively for testing errors.
 */
function createErrorTestApp(
  routeHandler,
) {
  const testApp = express();

  /*
   * Esta ruta existe solamente dentro
   * del entorno de pruebas.
   *
   * This route exists only inside
   * the test environment.
   */
  testApp.get(
    "/test-error",
    routeHandler,
  );

  /*
   * El middleware de errores debe registrarse
   * después de las rutas.
   *
   * The error middleware must be registered
   * after the routes.
   */
  testApp.use(errorHandler);

  return testApp;
}

/*
 * Pruebas de integración del middleware
 * encargado de manejar errores.
 *
 * Integration tests for the middleware
 * responsible for handling errors.
 */
describe("Error middleware", () => {
  /*
   * Restaura las funciones simuladas después
   * de cada prueba.
   *
   * Restores mocked functions after
   * each test.
   */
  afterEach(() => {
    vi.restoreAllMocks();
  });

  /*
   * Comprueba que un error controlado conserve
   * su código HTTP, código interno y mensaje.
   *
   * Checks that a controlled error preserves
   * its HTTP status, internal code, and message.
   */
  it(
    "returns a controlled application error",
    async () => {
      const testApp =
        createErrorTestApp(
          (
            request,
            response,
            next,
          ) => {
            const error = new Error(
              "The test request is invalid.",
            );

            error.statusCode = 400;
            error.code =
              "TEST_BAD_REQUEST";

            next(error);
          },
        );

      const response = await request(
        testApp,
      )
        .get("/test-error")
        .expect(400);

      expect(response.body).toEqual({
        status: "error",
        code: "TEST_BAD_REQUEST",
        message:
          "The test request is invalid.",
      });
    },
  );


  /*
 * Comprueba la integración entre AppError
 * y el middleware de errores.
 *
 * También verifica que los detalles adicionales
 * aparezcan en la respuesta JSON.
 *
 * Checks the integration between AppError
 * and the error middleware.
 *
 * It also verifies that additional details
 * are included in the JSON response.
 */
it(
  "returns AppError details",
  async () => {
    const testApp =
      createErrorTestApp(
        (
          request,
          response,
          next,
        ) => {
          const error = new AppError({
            message:
              "The request contains invalid fields.",

            statusCode: 422,

            code:
              "VALIDATION_ERROR",

            details: {
              workspaceName:
                "Workspace name is required.",
            },
          });

          next(error);
        },
      );

    const response = await request(
      testApp,
    )
      .get("/test-error")
      .expect(422);

    expect(response.body).toEqual({
      status: "error",

      code:
        "VALIDATION_ERROR",

      message:
        "The request contains invalid fields.",

      details: {
        workspaceName:
          "Workspace name is required.",
      },
    });
  },
);

  /*
   * Comprueba que un error inesperado utilice
   * el código HTTP 500 por defecto.
   *
   * Checks that an unexpected error uses
   * HTTP status code 500 by default.
   */
  it(
    "returns 500 for an unexpected error",
    async () => {
      /*
       * Evita mostrar el error intencional
       * en la terminal durante esta prueba.
       *
       * Prevents displaying the intentional
       * error in the terminal during this test.
       */
      vi.spyOn(
        console,
        "error",
      ).mockImplementation(() => {});

      const testApp =
        createErrorTestApp(
          (
            request,
            response,
            next,
          ) => {
            next(
              new Error(
                "Unexpected test failure.",
              ),
            );
          },
        );

      const response = await request(
        testApp,
      )
        .get("/test-error")
        .expect(500);

      expect(response.body).toEqual({
        status: "error",
        code:
          "INTERNAL_SERVER_ERROR",
        message:
          "Unexpected test failure.",
      });

      expect(
        console.error,
      ).toHaveBeenCalled();
    },
  );



});