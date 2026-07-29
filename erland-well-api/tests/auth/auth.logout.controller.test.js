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
    getCurrentUser: vi.fn(),
    loginUser: vi.fn(),
   
  }),
);

/*
 * Simula los servicios encargados de crear,
 * renovar y revocar sesiones.
 *
 * Mocks the services responsible for creating,
 * refreshing, and revoking sessions.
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

/*
 * Sim(),

    revokeAuthenticationSession:
      vi.fn(),
  }),
);

/ula los servicios utilizados para
 * establecer y eliminar la cookie.
 *
 * Mocks the services used to set
 * and clear the cookie.
 */
vi.mock(
  "../../src/modules/auth/refreshCookie.service.js",
  () => ({
    clearRefreshTokenCookie:
      vi.fn(),

    setRefreshTokenCookie:
      vi.fn(),
  }),
);

import { env } from "../../src/config/env.js";

import {
  logoutController,
} from "../../src/modules/auth/auth.controller.js";

import {
  revokeAuthenticationSession,
} from "../../src/modules/auth/authSession.service.js";

import {
  clearRefreshTokenCookie,
} from "../../src/modules/auth/refreshCookie.service.js";
import { getCurrentUser } from "../../src/modules/auth/auth.service.js";

/*
 * Crea una respuesta Express simulada.
 *
 * Creates a mocked Express response.
 */
function createMockResponse() {
  const response = {
    status: vi.fn(),
    send: vi.fn(),
  };

  /*
   * Permite encadenar:
   *
   * Allows chaining:
   *
   * response.status(204).send()
   */
  response.status.mockReturnValue(
    response,
  );

  return response;
}

/*
 * Crea una solicitud Express simulada
 * con una cookie de Refresh Token.
 *
 * Creates a mocked Express request
 * with a Refresh Token cookie.
 */
function createMockRequest() {
  return {
    cookies: {
      [env.refreshTokenCookieName]:
        "current-refresh-token",
    },
  };
}

/*
 * Pruebas del controlador encargado
 * de cerrar la sesión.
 *
 * Tests for the controller responsible
 * for signing the user out.
 */
describe("Auth logout controller", () => {
  /*
   * Limpia los mocks antes
   * de cada prueba.
   *
   * Clears mocks before
   * each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /*
   * Comprueba un cierre de sesión correcto.
   *
   * Checks a successful sign-out.
   */
  it(
    "revokes the session, clears the cookie, and returns HTTP 204",
    async () => {
      revokeAuthenticationSession
        .mockResolvedValue(true);

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await logoutController(
        request,
        response,
        next,
      );

      expect(
        revokeAuthenticationSession,
      ).toHaveBeenCalledTimes(1);

      expect(
        revokeAuthenticationSession,
      ).toHaveBeenCalledWith({
        refreshToken:
          "current-refresh-token",
      });

      expect(
        clearRefreshTokenCookie,
      ).toHaveBeenCalledTimes(1);

      expect(
        clearRefreshTokenCookie,
      ).toHaveBeenCalledWith(
        response,
      );

      expect(
        response.status,
      ).toHaveBeenCalledWith(204);

      expect(
        response.send,
      ).toHaveBeenCalledTimes(1);

      expect(
        response.send,
      ).toHaveBeenCalledWith();

      expect(
        next,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que la ausencia de una cookie
   * no impida completar el logout.
   *
   * Checks that a missing cookie does not
   * prevent sign-out from completing.
   */
  it(
    "returns HTTP 204 when the refresh cookie is missing",
    async () => {
      revokeAuthenticationSession
        .mockResolvedValue(false);

      const request = {
        cookies: {},
      };

      const response =
        createMockResponse();

      const next = vi.fn();

      await logoutController(
        request,
        response,
        next,
      );

      expect(
        revokeAuthenticationSession,
      ).toHaveBeenCalledWith({
        refreshToken: undefined,
      });

      expect(
        clearRefreshTokenCookie,
      ).toHaveBeenCalledWith(
        response,
      );

      expect(
        response.status,
      ).toHaveBeenCalledWith(204);

      expect(
        response.send,
      ).toHaveBeenCalledTimes(1);

      expect(
        next,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que la cookie sea eliminada
   * incluso cuando falla la revocación.
   *
   * Checks that the cookie is cleared
   * even when revocation fails.
   */
  it(
    "clears the cookie and forwards revocation errors",
    async () => {
      const revocationError =
        new Error(
          "Session revocation failed.",
        );

      revokeAuthenticationSession
        .mockRejectedValue(
          revocationError,
        );

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await logoutController(
        request,
        response,
        next,
      );

      expect(
        clearRefreshTokenCookie,
      ).toHaveBeenCalledTimes(1);

      expect(
        clearRefreshTokenCookie,
      ).toHaveBeenCalledWith(
        response,
      );

      expect(
        next,
      ).toHaveBeenCalledTimes(1);

      expect(
        next,
      ).toHaveBeenCalledWith(
        revocationError,
      );

      expect(
        response.status,
      ).not.toHaveBeenCalled();

      expect(
        response.send,
      ).not.toHaveBeenCalled();
    },
  );
});