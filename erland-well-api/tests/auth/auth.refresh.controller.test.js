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
 * Simula el servicio encargado de crear
 * y renovar sesiones de autenticación.
 *
 * Mocks the service responsible for creating
 * and refreshing authentication sessions.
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

/*
 * Simula el servicio encargado
 * de establecer la cookie.
 *
 * Mocks the service responsible
 * for setting the cookie.
 */
vi.mock(
  "../../src/modules/auth/refreshCookie.service.js",
  () => ({
    setRefreshTokenCookie:
      vi.fn(),
  }),
);

import { env } from "../../src/config/env.js";

import {
  refreshController,
} from "../../src/modules/auth/auth.controller.js";

import {
  refreshAuthenticationSession,
} from "../../src/modules/auth/authSession.service.js";

import {
  setRefreshTokenCookie,
} from "../../src/modules/auth/refreshCookie.service.js";

/*
 * Crea una respuesta Express simulada.
 *
 * Creates a mocked Express response.
 */
function createMockResponse() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
  };

  response.status.mockReturnValue(
    response,
  );

  return response;
}

/*
 * Crea una solicitud Express simulada
 * con la cookie del Refresh Token.
 *
 * Creates a mocked Express request
 * with the Refresh Token cookie.
 */
function createMockRequest() {
  return {
    cookies: {
      [env.refreshTokenCookieName]:
        "current-refresh-token",
    },

    ip: "192.168.1.10",

    get: vi.fn(
      (headerName) => {
        if (
          headerName === "user-agent"
        ) {
          return "Mozilla/5.0 Test Browser";
        }

        return undefined;
      },
    ),
  };
}

/*
 * Pruebas del controlador encargado
 * de renovar la sesión.
 *
 * Tests for the controller responsible
 * for refreshing the session.
 */
describe("Auth refresh controller", () => {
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
   * Comprueba una renovación correcta.
   *
   * Checks a successful session refresh.
   */
  it(
    "refreshes the session and returns a new access token",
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

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await refreshController(
        request,
        response,
        next,
      );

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
          "192.168.1.10",
      });

      /*
       * La cookie anterior debe reemplazarse
       * con el Refresh Token nuevo.
       *
       * The previous cookie must be replaced
       * with the new Refresh Token.
       */
      expect(
        setRefreshTokenCookie,
      ).toHaveBeenCalledWith(
        response,
        "new-refresh-token",
      );

      expect(
        response.status,
      ).toHaveBeenCalledWith(200);

      expect(
        response.json,
      ).toHaveBeenCalledWith({
        status: "success",

        data: {
          accessToken:
            "new-access-token",
        },
      });

      /*
       * El Refresh Token y sessionId
       * no deben aparecer en el JSON.
       *
       * The Refresh Token and sessionId
       * must not appear in the JSON.
       */
      const responseBody =
        response.json.mock.calls[0][0];

      expect(
        responseBody.data.refreshToken,
      ).toBeUndefined();

      expect(
        responseBody.data.sessionId,
      ).toBeUndefined();

      expect(
        next,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que los errores de renovación
   * sean enviados al middleware global.
   *
   * Checks that refresh errors are forwarded
   * to the global middleware.
   */
  it(
    "forwards refresh errors to next",
    async () => {
      const refreshError =
        new Error(
          "Refresh failed.",
        );

      refreshAuthenticationSession
        .mockRejectedValue(
          refreshError,
        );

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await refreshController(
        request,
        response,
        next,
      );

      expect(
        next,
      ).toHaveBeenCalledTimes(1);

      expect(
        next,
      ).toHaveBeenCalledWith(
        refreshError,
      );

      expect(
        setRefreshTokenCookie,
      ).not.toHaveBeenCalled();

      expect(
        response.status,
      ).not.toHaveBeenCalled();

      expect(
        response.json,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que la ausencia de la cookie
   * sea delegada al servicio de renovación.
   *
   * Checks that a missing cookie
   * is delegated to the refresh service.
   */
  it(
    "forwards an error when the refresh cookie is missing",
    async () => {
      const missingTokenError =
        new Error(
          "Refresh token is missing.",
        );

      refreshAuthenticationSession
        .mockRejectedValue(
          missingTokenError,
        );

      const request = {
        cookies: {},

        ip: "192.168.1.10",

        get: vi.fn(() => null),
      };

      const response =
        createMockResponse();

      const next = vi.fn();

      await refreshController(
        request,
        response,
        next,
      );

      expect(
        refreshAuthenticationSession,
      ).toHaveBeenCalledWith({
        refreshToken: undefined,
        userAgent: null,
        ipAddress:
          "192.168.1.10",
      });

      expect(
        next,
      ).toHaveBeenCalledWith(
        missingTokenError,
      );

      expect(
        setRefreshTokenCookie,
      ).not.toHaveBeenCalled();

      expect(
        response.json,
      ).not.toHaveBeenCalled();
    },
  );
});