import request from "supertest";

import {
  describe,
  expect,
  it,
} from "vitest";

import app from "../src/app.js";

/*
 * Pruebas de integración del endpoint
 * de disponibilidad de la API.
 *
 * Integration tests for the API
 * readiness endpoint.
 */
describe("GET /ready", () => {
  /*
   * Durante estas pruebas importamos app.js
   * directamente y no ejecutamos server.js.
   *
   * Por eso MongoDB no está conectado y
   * la respuesta esperada es 503.
   *
   * During these tests, app.js is imported
   * directly and server.js is not executed.
   *
   * Therefore, MongoDB is not connected and
   * the expected response is 503.
   */
  it(
    "returns not ready when MongoDB is disconnected",
    async () => {
      const response = await request(app)
        .get("/ready")
        .expect(503);

      expect(response.body).toMatchObject({
        status: "not_ready",
        service: "erland-well-api",
        database: "disconnected",
      });
    },
  );

  /*
   * Comprueba que el timestamp sea
   * una fecha ISO válida.
   *
   * Checks that the timestamp is
   * a valid ISO date.
   */
  it("returns a valid ISO timestamp", async () => {
    const response = await request(app)
      .get("/ready")
      .expect(503);

    const timestampDate = new Date(
      response.body.timestamp,
    );

    expect(
      Number.isNaN(timestampDate.getTime()),
    ).toBe(false);

    expect(
      timestampDate.toISOString(),
    ).toBe(response.body.timestamp);
  });
});