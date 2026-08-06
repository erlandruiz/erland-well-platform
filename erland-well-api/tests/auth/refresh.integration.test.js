import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula auth.service.js porque
 * auth.controller.js importa sus funciones.
 *
 * Mocks auth.service.js because
 * auth.controller.js imports its functions.
 */
vi.mock(
  "../../src/modules/auth/auth.service.js",
  () => ({
    loginUser: vi.fn(),
    registerUser: vi.fn(),
  }),
);

/*
 * Simula la creación y renovación
 * de sesiones de autenticación.
 *
 * Mocks authentication session creation
 * and refresh operations.
 */
vi.mock(
  "../../src/modules/auth/authSession.service.js",
  () => ({
    createAuthenticationSession:
      vi.fn(),

    refreshAuthenticationSession:
      vi.fn(),
  }),
);


import app from "../../src/app.js";

import { env } from "../../src/config/env.js";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  refreshAuthenticationSession,
} from "../../src/modules/auth/authSession.service.js";

/*
 * Pruebas de integración de la renovación
 * de sesión dentro de app.js.
 *
 * Integration tests for session refresh
 * inside app.js.
 */
describe("POST /api/auth/refresh integration", () => {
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
   * Comprueba una renovación correcta
   * mediante la aplicación principal.
   *
   * Checks a successful refresh through
   * the main application.
   */
  it(
    "rotates the refresh cookie and returns a new access token",
    async () => {
      refreshAuthenticationSession
        .mockResolvedValue({
          accessToken:
            "new-access-token",

          refreshToken:
            "new-refresh-token",

          sessionId:
            "new-session-id",
        });

      const response = await request(app)
        .post("/api/auth/refresh")
        .set(
          "Cookie",
          `${env.refreshTokenCookieName}=current-refresh-token`,
        )
        .set(
          "User-Agent",
          "Mozilla/5.0 Test Browser",
        )
        .send();

      expect(
        response.statusCode,
      ).toBe(200);

      expect(
        refreshAuthenticationSession,
      ).toHaveBeenCalledTimes(1);

      expect(
        refreshAuthenticationSession,
      ).toHaveBeenCalledWith({
        refreshToken:
          "current-refresh-token",

        userAgent:
          "Mozilla/5.0 Test Browser",

        ipAddress:
          expect.any(String),
      });

      expect(response.body).toEqual({
        status: "success",

        data: {
          accessToken:
            "new-access-token",
        },
      });

      /*
       * La respuesta JSON no debe exponer
       * el Refresh Token ni sessionId.
       *
       * The JSON response must not expose
       * the Refresh Token or sessionId.
       */
      expect(
        response.body.data.refreshToken,
      ).toBeUndefined();

      expect(
        response.body.data.sessionId,
      ).toBeUndefined();

      /*
       * Comprueba que la cookie anterior
       * haya sido reemplazada.
       *
       * Checks that the previous cookie
       * was replaced.
       */
      const setCookieHeader =
        response.headers["set-cookie"];

      expect(
        setCookieHeader,
      ).toBeDefined();

      expect(
        Array.isArray(
          setCookieHeader,
        ),
      ).toBe(true);

      const refreshCookie =
        setCookieHeader.find(
          (cookieValue) =>
            cookieValue.startsWith(
              `${env.refreshTokenCookieName}=`,
            ),
        );

      expect(
        refreshCookie,
      ).toBeDefined();

      expect(
        refreshCookie,
      ).toContain(
        "new-refresh-token",
      );

      expect(
        refreshCookie,
      ).toContain("HttpOnly");

      expect(
        refreshCookie,
      ).toContain(
        "Path=/api/auth",
      );
    },
  );

  /*
   * Comprueba que una cookie inválida
   * produzca una respuesta HTTP 401.
   *
   * Checks that an invalid cookie
   * produces an HTTP 401 response.
   */
  it(
    "returns HTTP 401 for an invalid refresh token",
    async () => {
      refreshAuthenticationSession
        .mockRejectedValue(
          new AppError({
            message:
              "The refresh token is invalid or expired.",

            statusCode: 401,

            code:
              "INVALID_REFRESH_TOKEN",
          }),
        );

      const response = await request(app)
        .post("/api/auth/refresh")
        .set(
          "Cookie",
          `${env.refreshTokenCookieName}=invalid-refresh-token`,
        )
        .send();

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body).toEqual({
        status: "error",

        code:
          "INVALID_REFRESH_TOKEN",

        message:
          "The refresh token is invalid or expired.",
      });

      expect(
        response.headers["set-cookie"],
      ).toBeUndefined();
    },
  );

  /*
   * Comprueba la respuesta cuando
   * la cookie no está presente.
   *
   * Checks the response when
   * the cookie is not present.
   */
  it(
    "returns HTTP 401 when the refresh cookie is missing",
    async () => {
      refreshAuthenticationSession
        .mockRejectedValue(
          new AppError({
            message:
              "The refresh token is invalid or expired.",

            statusCode: 401,

            code:
              "INVALID_REFRESH_TOKEN",
          }),
        );

      const response = await request(app)
        .post("/api/auth/refresh")
        .send();

      expect(
        refreshAuthenticationSession,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          refreshToken:
            undefined,
        }),
      );

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body.code).toBe(
        "INVALID_REFRESH_TOKEN",
      );

      expect(
        response.headers["set-cookie"],
      ).toBeUndefined();
    },
  );
});