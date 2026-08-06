import request from "supertest";

import {
  describe,
  expect,
  it,
} from "vitest";

import app from "../src/app.js";

/*
 * Pruebas de integración para rutas
 * que no existen dentro de la API.
 *
 * Integration tests for routes
 * that do not exist in the API.
 */
describe("Not found middleware", () => {
  /*
   * Comprueba que una ruta inexistente
   * responda con el código HTTP 404.
   *
   * Checks that a nonexistent route
   * responds with HTTP status code 404.
   */
  it(
    "returns 404 for an unknown route",
    async () => {
      const response = await request(app)
        .get("/ruta-inexistente")
        .expect(404);

      expect(response.body).toEqual({
        status: "error",
        code: "ROUTE_NOT_FOUND",
        message:
          "Route GET /ruta-inexistente was not found.",
      });
    },
  );

  /*
   * Comprueba que el middleware también
   * incluya el método HTTP utilizado.
   *
   * Checks that the middleware also
   * includes the HTTP method used.
   */
  it(
    "includes the HTTP method in the message",
    async () => {
      const response = await request(app)
        .post("/unknown-resource")
        .expect(404);

      expect(response.body).toMatchObject({
        status: "error",
        code: "ROUTE_NOT_FOUND",
        message:
          "Route POST /unknown-resource was not found.",
      });
    },
  );
});