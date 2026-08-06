import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { env } from "../../src/config/env.js";

import {
  clearRefreshTokenCookie,
  getRefreshCookieOptions,
  setRefreshTokenCookie,
} from "../../src/modules/auth/refreshCookie.service.js";

/*
 * Pruebas unitarias del servicio encargado
 * de administrar la cookie del Refresh Token.
 *
 * Unit tests for the service responsible
 * for managing the Refresh Token cookie.
 */
describe("Refresh cookie service", () => {
  /*
   * Comprueba las opciones de seguridad
   * utilizadas por la cookie.
   *
   * Checks the security options
   * used by the cookie.
   */
  it(
    "returns secure refresh cookie options",
    () => {
      const options =
        getRefreshCookieOptions();

      const isProduction =
        env.nodeEnvironment ===
        "production";

      expect(options.httpOnly).toBe(true);

      expect(options.secure).toBe(
        isProduction,
      );

      expect(options.sameSite).toBe(
        isProduction
          ? "none"
          : "lax",
      );

      expect(options.path).toBe(
        "/api/auth",
      );

      expect(options.maxAge).toBe(
        7 * 24 * 60 * 60 * 1000,
      );
    },
  );

  /*
   * Comprueba que el Refresh Token sea
   * colocado en la cookie configurada.
   *
   * Checks that the Refresh Token is
   * placed in the configured cookie.
   */
  it(
    "sets the refresh token cookie",
    () => {
      const response = {
        cookie: vi.fn(),
      };

      setRefreshTokenCookie(
        response,
        "  refresh-token-value  ",
      );

      expect(
        response.cookie,
      ).toHaveBeenCalledTimes(1);

      expect(
        response.cookie,
      ).toHaveBeenCalledWith(
        env.refreshTokenCookieName,
        "refresh-token-value",
        getRefreshCookieOptions(),
      );
    },
  );

  /*
   * Comprueba que no se permita crear
   * una cookie con un token inválido.
   *
   * Checks that a cookie cannot be created
   * with an invalid token.
   */
  it(
    "rejects an invalid refresh token",
    () => {
      const response = {
        cookie: vi.fn(),
      };

      expect(() =>
        setRefreshTokenCookie(
          response,
          "",
        ),
      ).toThrow(
        "Refresh token must be a non-empty string.",
      );

      expect(() =>
        setRefreshTokenCookie(
          response,
          "   ",
        ),
      ).toThrow(TypeError);

      expect(() =>
        setRefreshTokenCookie(
          response,
          null,
        ),
      ).toThrow(TypeError);

      expect(
        response.cookie,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que la cookie pueda eliminarse
   * durante el cierre de sesión.
   *
   * Checks that the cookie can be removed
   * during sign-out.
   */
  it(
    "clears the refresh token cookie",
    () => {
      const response = {
        clearCookie: vi.fn(),
      };

      clearRefreshTokenCookie(
        response,
      );

      const options =
        getRefreshCookieOptions();

      /*
       * maxAge no debe enviarse al eliminar
       * la cookie.
       *
       * maxAge must not be sent when clearing
       * the cookie.
       */
      const {
        maxAge,
        ...expectedClearOptions
      } = options;

      expect(maxAge).toEqual(
        expect.any(Number),
      );

      expect(
        response.clearCookie,
      ).toHaveBeenCalledTimes(1);

      expect(
        response.clearCookie,
      ).toHaveBeenCalledWith(
        env.refreshTokenCookieName,
        expectedClearOptions,
      );
    },
  );
});