import request from "supertest";

import {
  describe,
  expect,
  it,
} from "vitest";

import app from "../src/app.js";
import { env } from "../src/config/env.js";

/*
 * Pruebas de integración relacionadas
 * con la seguridad HTTP y CORS.
 *
 * Integration tests related
 * to HTTP security and CORS.
 */
describe("HTTP security", () => {
  /*
   * Comprueba que Express no revele
   * la tecnología utilizada por la API.
   *
   * Checks that Express does not expose
   * the technology used by the API.
   */
  it(
    "does not expose the X-Powered-By header",
    async () => {
      const response = await request(app)
        .get("/health")
        .expect(200);

      expect(
        response.headers["x-powered-by"],
      ).toBeUndefined();
    },
  );

  /*
   * Comprueba que Helmet agregue una
   * cabecera de seguridad importante.
   *
   * Checks that Helmet adds an
   * important security header.
   */
  it(
    "adds the X-Content-Type-Options header",
    async () => {
      const response = await request(app)
        .get("/health")
        .expect(200);

      expect(
        response.headers[
          "x-content-type-options"
        ],
      ).toBe("nosniff");
    },
  );
});

/*
 * Pruebas de integración de la
 * configuración CORS.
 *
 * Integration tests for the
 * CORS configuration.
 */
describe("CORS configuration", () => {
  /*
   * Comprueba que el frontend autorizado
   * reciba la cabecera CORS correspondiente.
   *
   * Checks that the authorized frontend
   * receives the corresponding CORS header.
   */
  it(
    "allows the configured client origin",
    async () => {
      const response = await request(app)
        .get("/health")
        .set(
          "Origin",
          env.clientOrigin,
        )
        .expect(200);

      expect(
        response.headers[
          "access-control-allow-origin"
        ],
      ).toBe(env.clientOrigin);

      expect(
        response.headers[
          "access-control-allow-credentials"
        ],
      ).toBe("true");
    },
  );

  /*
   * Comprueba que un origen diferente
   * no reciba autorización CORS.
   *
   * Checks that a different origin
   * does not receive CORS authorization.
   */
  it(
    "does not authorize an unknown origin",
    async () => {
      const response = await request(app)
        .get("/health")
        .set(
          "Origin",
          "https://unknown.example.com",
        )
        .expect(200);

      expect(
        response.headers[
          "access-control-allow-origin"
        ],
      ).toBeUndefined();
    },
  );
});