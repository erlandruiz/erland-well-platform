import request from "supertest";
import {
  describe,
  expect,
  it,
} from "vitest";

import app from "../src/app.js";

/*
 * Pruebas de integración del endpoint de salud.
 * Integration tests for the health endpoint.
 */
describe("GET /health", () => {
  /*
   * Comprueba que la API responda correctamente
   * y entregue la información esperada.
   *
   * Checks that the API responds correctly
   * and returns the expected information.
   */
  it("returns the API health status", async () => {
    const response = await request(app)
      .get("/health")
      .expect(200);

    expect(response.body).toMatchObject({
      status: "ok",
      service: "erland-well-api",
      version: "0.1.0",
    });

    expect(response.body.timestamp).toEqual(
      expect.any(String),
    );
  });

  /*
   * Comprueba que el timestamp sea una fecha válida.
   * Checks that the timestamp is a valid date.
   */
  it("returns a valid ISO timestamp", async () => {
    const response = await request(app)
      .get("/health")
      .expect(200);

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
