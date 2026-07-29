import { Types } from "mongoose";
import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula todas las funciones de auth.service.js
 * importadas por auth.controller.js.
 *
 * Mocks all auth.service.js functions
 * imported by auth.controller.js.
 */
vi.mock(
  "../../src/modules/auth/auth.service.js",
  () => ({
    getCurrentUser: vi.fn(),
    loginUser: vi.fn(),
    registerUser: vi.fn(),
  }),
);

import app from "../../src/app.js";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  getCurrentUser,
} from "../../src/modules/auth/auth.service.js";

import {
  createAccessToken,
} from "../../src/modules/auth/token.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Genera un ObjectId válido convertido
 * a cadena de texto.
 *
 * Generates a valid ObjectId converted
 * to a string.
 */
function createObjectIdString() {
  return new Types.ObjectId().toString();
}

/*
 * Pruebas de integración de la ruta
 * del usuario autenticado.
 *
 * Integration tests for the current
 * authenticated user route.
 */
describe("GET /api/auth/me integration", () => {
  /*
   * Limpia el historial de los mocks
   * antes de cada prueba.
   *
   * Clears mock history
   * before each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba el flujo completo utilizando
   * un Access Token válido.
   *
   * Checks the complete flow using
   * a valid Access Token.
   */
  it(
    "returns the current user through the main application",
    async () => {
      const userId =
        createObjectIdString();

      const companyId =
        createObjectIdString();

      const publicUser = {
        id: userId,
        name: "Erland Ruiz",
        email: "erland@example.com",
        role: USER_ROLES.OWNER,
        companyId,
        isActive: true,
      };

      getCurrentUser.mockResolvedValue(
        publicUser,
      );

      const accessToken =
        createAccessToken({
          userId,
          role: USER_ROLES.OWNER,
          companyId,
        });

      const response = await request(app)
        .get("/api/auth/me")
        .set(
          "Authorization",
          `Bearer ${accessToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(200);

      /*
       * authenticate obtiene userId del token
       * y meController lo envía al servicio.
       *
       * authenticate gets userId from the token
       * and meController sends it to the service.
       */
      expect(
        getCurrentUser,
      ).toHaveBeenCalledTimes(1);

      expect(
        getCurrentUser,
      ).toHaveBeenCalledWith({
        userId,
      });

      expect(response.body).toEqual({
        status: "success",

        data: {
          user: publicUser,
        },
      });
    },
  );

  /*
   * Comprueba que una solicitud sin Access Token
   * sea rechazada antes de consultar al usuario.
   *
   * Checks that a request without an Access Token
   * is rejected before querying the user.
   */
  it(
    "returns HTTP 401 when the access token is missing",
    async () => {
      const response = await request(app)
        .get("/api/auth/me");

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body).toEqual({
        status: "error",

        code:
          "AUTHENTICATION_REQUIRED",

        message:
          "A valid access token is required.",
      });

      expect(
        getCurrentUser,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que un usuario desactivado
   * no pueda continuar utilizando /me.
   *
   * Checks that a disabled user cannot
   * continue using /me.
   */
  it(
    "returns HTTP 401 when the authenticated user is unavailable",
    async () => {
      const userId =
        createObjectIdString();

      const accessToken =
        createAccessToken({
          userId,
          role: USER_ROLES.VIEWER,
        });

      getCurrentUser.mockRejectedValue(
        new AppError({
          message:
            "The authenticated user is no longer available.",

          statusCode: 401,

          code:
            "AUTHENTICATED_USER_NOT_AVAILABLE",
        }),
      );

      const response = await request(app)
        .get("/api/auth/me")
        .set(
          "Authorization",
          `Bearer ${accessToken}`,
        );

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body).toEqual({
        status: "error",

        code:
          "AUTHENTICATED_USER_NOT_AVAILABLE",

        message:
          "The authenticated user is no longer available.",
      });

      expect(
        getCurrentUser,
      ).toHaveBeenCalledWith({
        userId,
      });
    },
  );
});