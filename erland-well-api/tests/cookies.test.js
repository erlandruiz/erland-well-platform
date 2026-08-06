import cookieParser from "cookie-parser";
import express from "express";
import request from "supertest";

import {
  describe,
  expect,
  it,
} from "vitest";

/*
 * Crea una aplicación Express aislada
 * para probar la lectura de cookies.
 *
 * Creates an isolated Express application
 * for testing cookie reading.
 */
function createCookieTestApp() {
  const testApp = express();

  /*
   * Convierte la cabecera Cookie en
   * el objeto request.cookies.
   *
   * Converts the Cookie header into
   * the request.cookies object.
   */
  testApp.use(cookieParser());

  /*
   * Esta ruta existe únicamente
   * dentro del entorno de pruebas.
   *
   * This route exists only
   * inside the test environment.
   */
  testApp.get(
    "/test-cookie",
    (request, response) => {
      return response.status(200).json({
        refreshToken:
          request.cookies.refreshToken ??
          null,
      });
    },
  );

  return testApp;
}

/*
 * Pruebas de integración para
 * la lectura de cookies.
 *
 * Integration tests for
 * cookie parsing.
 */
describe("Cookie parser middleware", () => {
  /*
   * Comprueba que una cookie recibida
   * pueda leerse desde request.cookies.
   *
   * Checks that a received cookie
   * can be read from request.cookies.
   */
  it(
    "reads the refresh token cookie",
    async () => {
      const testApp =
        createCookieTestApp();

      const response = await request(
        testApp,
      )
        .get("/test-cookie")
        .set(
          "Cookie",
          "refreshToken=test-refresh-token",
        )
        .expect(200);

      expect(response.body).toEqual({
        refreshToken:
          "test-refresh-token",
      });
    },
  );

  /*
   * Comprueba que la API responda con null
   * cuando la cookie no fue enviada.
   *
   * Checks that the API responds with null
   * when the cookie was not sent.
   */
  it(
    "returns null when the cookie is missing",
    async () => {
      const testApp =
        createCookieTestApp();

      const response = await request(
        testApp,
      )
        .get("/test-cookie")
        .expect(200);

      expect(response.body).toEqual({
        refreshToken: null,
      });
    },
  );
});