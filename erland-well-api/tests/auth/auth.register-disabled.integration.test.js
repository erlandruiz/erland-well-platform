import request from "supertest";

import {
  describe,
  expect,
  it,
} from "vitest";

import app from "../../src/app.js";

/*
 * Comprueba que la aplicación principal
 * no exponga una ruta de registro público.
 *
 * Checks that the main application
 * does not expose a public registration route.
 */
describe(
  "POST /api/auth/register",
  () => {
    /*
     * Las cuentas nuevas deben crearse mediante
     * el flujo seguro de invitaciones.
     *
     * New accounts must be created through
     * the secure invitation flow.
     */
    it(
      "does not expose public registration",
      async () => {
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