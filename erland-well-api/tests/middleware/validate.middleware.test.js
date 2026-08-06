import express from "express";
import request from "supertest";
import { z } from "zod";

import {
  describe,
  expect,
  it,
} from "vitest";

import {
  error,
} from "vitest";

import {errorHandler,
} from "../../src/middleware/error.middleware.js";

import {
  validateBody,
} from "../../src/middleware/validate.middleware.js";

/*
 * Esquema pequeño utilizado únicamente
 * para probar el middleware.
 *
 * Small schema used only
 * for testing the middleware.
 */
const testSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(
        2,
        "Name must contain at least 2 characters.",
      ),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email(
        "Email must be a valid email address.",
      ),
  })
  .strict();

/*
 * Crea una aplicación Express aislada
 * para estas pruebas.
 *
 * Creates an isolated Express application
 * for these tests.
 */
function createTestApp() {
  const app = express();

  app.use(express.json());

  app.post(
    "/test-validation",
    validateBody(testSchema),
    (requestObject, response) => {
      return response.status(200).json({
        status: "success",
        data: requestObject.body,
      });
    },
  );

  app.use(errorHandler);

  return app;
}

describe("validateBody middleware", () => {
  /*
   * Comprueba que una solicitud válida
   * continúe hasta el controlador.
   *
   * Checks that a valid request
   * continues to the controller.
   */
  it(
    "accepts and normalizes valid body data",
    async () => {
      const app = createTestApp();

      const response = await request(app)
        .post("/test-validation")
        .send({
          name: "  Erland Ruiz  ",
          email:
            "  ERLAND@EXAMPLE.COM  ",
        });

      expect(response.statusCode).toBe(200);

      expect(response.body).toEqual({
        status: "success",
        data: {
          name: "Erland Ruiz",
          email: "erland@example.com",
        },
      });
    },
  );

  /*
   * Comprueba que los campos inválidos
   * produzcan una respuesta HTTP 422.
   *
   * Checks that invalid fields produce
   * an HTTP 422 response.
   */
  it(
    "returns validation details for invalid fields",
    async () => {
      const app = createTestApp();

      const response = await request(app)
        .post("/test-validation")
        .send({
          name: "",
          email: "invalid-email",
        });

      expect(response.statusCode).toBe(422);

      expect(response.body.status).toBe(
        "error",
      );

      expect(response.body.code).toBe(
        "VALIDATION_ERROR",
      );

      expect(response.body.message).toBe(
        "The request body contains invalid data.",
      );

      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "name",
            message:
              "Name must contain at least 2 characters.",
          }),

          expect.objectContaining({
            field: "email",
            message:
              "Email must be a valid email address.",
          }),
        ]),
      );
    },
  );

  /*
   * Comprueba que los campos no definidos
   * por el esquema sean rechazados.
   *
   * Checks that fields not defined
   * by the schema are rejected.
   */
  it(
    "rejects unknown body fields",
    async () => {
      const app = createTestApp();

      const response = await request(app)
        .post("/test-validation")
        .send({
          name: "Erland Ruiz",
          email: "erland@example.com",
          role: "owner",
        });

      expect(response.statusCode).toBe(422);

      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "body",
            validationCode:
              "unrecognized_keys",
          }),
        ]),
      );
    },
  );

  /*
   * Comprueba que validateBody no acepte
   * un esquema inválido.
   *
   * Checks that validateBody does not accept
   * an invalid schema.
   */
  it(
    "throws when a valid Zod schema is not provided",
    () => {
      expect(() =>
        validateBody(null),
      ).toThrow(
        "A valid Zod schema is required.",
      );

      expect(() =>
        validateBody({}),
      ).toThrow(TypeError);
    },
  );
});