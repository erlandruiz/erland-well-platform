import request from "supertest";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula las funciones principales
 * del servicio de autenticación.
 *
 * Mocks the main authentication
 * service functions.
 */
vi.mock(
  "../../src/modules/auth/auth.service.js",
  () => ({
    loginUser: vi.fn(),
    registerUser: vi.fn(),
  }),
);

/*
 * Simula la creación, renovación
 * y revocación de sesiones.
 *
 * Mocks session creation, refresh,
 * and revocation.
 */
vi.mock(
  "../../src/modules/auth/authSession.service.js",
  () => ({
    createAuthenticationSession:
      vi.fn(),

    refreshAuthenticationSession:
      vi.fn(),

    revokeAuthenticationSession:
      vi.fn(),
  }),
);

import app from "../../src/app.js";

import { env } from "../../src/config/env.js";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  revokeAuthenticationSession,
} from "../../src/modules/auth/authSession.service.js";

/*
 * Pruebas de integración del cierre
 * de sesión mediante app.js.
 *
 * Integration tests for signing out
 * through app.js.
 */
describe("POST /api/auth/logout integration", () => {
  let consoleErrorSpy;

  /*
   * Limpia los mocks y oculta únicamente
   * los errores esperados de estas pruebas.
   *
   * Clears mocks and hides only the expected
   * errors produced by these tests.
   */
  beforeEach(() => {
    vi.clearAllMocks();

    consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  /*
   * Restaura console.error después
   * de cada prueba.
   *
   * Restores console.error after
   * each test.
   */
  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  /*
   * Comprueba el cierre de sesión completo
   * cuando existe una cookie válida.
   *
   * Checks the complete sign-out flow
   * when a valid cookie exists.
   */
  it(
    "revokes the session and clears the refresh cookie",
    async () => {
      revokeAuthenticationSession
        .mockResolvedValue(true);

      const response = await request(app)
        .post("/api/auth/logout")
        .set(
          "Cookie",
          `${env.refreshTokenCookieName}=current-refresh-token`,
        )
        .send();

      expect(
        response.statusCode,
      ).toBe(204);

      expect(
        revokeAuthenticationSession,
      ).toHaveBeenCalledTimes(1);

      expect(
        revokeAuthenticationSession,
      ).toHaveBeenCalledWith({
        refreshToken:
          "current-refresh-token",
      });

      /*
       * Una respuesta 204 no debe contener
       * un cuerpo JSON.
       *
       * A 204 response must not contain
       * a JSON body.
       */
      expect(response.text).toBe("");

      /*
       * Express debe enviar una nueva cabecera
       * Set-Cookie para eliminar la cookie.
       *
       * Express must send a new Set-Cookie header
       * to remove the cookie.
       */
      const setCookieHeader =
        response.headers["set-cookie"];

      expect(
        setCookieHeader,
      ).toBeDefined();

      expect(
        Array.isArray(setCookieHeader),
      ).toBe(true);

      const clearedCookie =
        setCookieHeader.find(
          (cookieValue) =>
            cookieValue.startsWith(
              `${env.refreshTokenCookieName}=`,
            ),
        );

      expect(
        clearedCookie,
      ).toBeDefined();

      expect(
        clearedCookie,
      ).toContain(
        `${env.refreshTokenCookieName}=;`,
      );

      expect(
        clearedCookie,
      ).toContain(
        "Path=/api/auth",
      );

      expect(
        clearedCookie,
      ).toContain("HttpOnly");

      expect(
        clearedCookie,
      ).toContain(
        "Expires=Thu, 01 Jan 1970",
      );
    },
  );

  /*
   * El logout debe ser idempotente.
   *
   * Aunque no exista una cookie, la API
   * debe responder correctamente y ordenar
   * su eliminación en el navegador.
   *
   * Sign-out must be idempotent.
   *
   * Even when no cookie exists, the API must
   * respond successfully and instruct the
   * browser to remove it.
   */
  it(
    "returns HTTP 204 when the refresh cookie is missing",
    async () => {
      revokeAuthenticationSession
        .mockResolvedValue(false);

      const response = await request(app)
        .post("/api/auth/logout")
        .send();

      expect(
        revokeAuthenticationSession,
      ).toHaveBeenCalledWith({
        refreshToken: undefined,
      });

      expect(
        response.statusCode,
      ).toBe(204);

      expect(response.text).toBe("");

      expect(
        response.headers["set-cookie"],
      ).toBeDefined();
    },
  );

  /*
   * Comprueba que la cookie sea eliminada
   * incluso cuando ocurre un error interno.
   *
   * Checks that the cookie is cleared
   * even when an internal error occurs.
   */
  it(
    "clears the cookie and reports an internal revocation error",
    async () => {
      revokeAuthenticationSession
        .mockRejectedValue(
          new AppError({
            message:
              "Session revocation failed.",

            statusCode: 500,

            code:
              "SESSION_REVOCATION_FAILED",
          }),
        );

      const response = await request(app)
        .post("/api/auth/logout")
        .set(
          "Cookie",
          `${env.refreshTokenCookieName}=current-refresh-token`,
        )
        .send();

      expect(
        response.statusCode,
      ).toBe(500);

      expect(response.body).toEqual({
        status: "error",

        code:
          "SESSION_REVOCATION_FAILED",

        message:
          "Session revocation failed.",
      });

      /*
       * La cookie local debe eliminarse
       * aunque la revocación persistente falle.
       *
       * The local cookie must be removed even
       * when persistent revocation fails.
       */
      expect(
        response.headers["set-cookie"],
      ).toBeDefined();

      expect(
        consoleErrorSpy,
      ).toHaveBeenCalled();
    },
  );
});