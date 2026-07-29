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

  }),
);

/*
 * Simula las funciones de sesión importadas
 * por auth.controller.js.
 *
 * Mocks the session functions imported
 * by auth.controller.js.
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
 * Simula las funciones de cookies importadas
 * por auth.controller.js.
 *
 * Mocks the cookie functions imported
 * by auth.controller.js.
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

import {
  getCurrentUser,
} from "../../src/modules/auth/auth.service.js";

import {
  meController,
} from "../../src/modules/auth/auth.controller.js";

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
 * Crea una solicitud que representa
 * a un usuario autenticado.
 *
 * Creates a request representing
 * an authenticated user.
 */
function createMockRequest() {
  return {
    auth: {
      userId:
        "507f1f77bcf86cd799439011",

      role: "owner",

      companyId: null,
    },
  };
}

/*
 * Pruebas del controlador que devuelve
 * al usuario autenticado actual.
 *
 * Tests for the controller that returns
 * the current authenticated user.
 */
describe("Auth me controller", () => {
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
   * Comprueba que el controlador devuelva
   * la información pública del usuario.
   *
   * Checks that the controller returns
   * the user's public information.
   */
  it(
    "returns the current authenticated user",
    async () => {
      const publicUser = {
        id:
          "507f1f77bcf86cd799439011",

        name: "Erland Ruiz",

        email:
          "erland@example.com",

        role: "owner",

        companyId: null,

        isActive: true,
      };

      getCurrentUser.mockResolvedValue(
        publicUser,
      );

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await meController(
        request,
        response,
        next,
      );

      expect(
        getCurrentUser,
      ).toHaveBeenCalledTimes(1);

      expect(
        getCurrentUser,
      ).toHaveBeenCalledWith({
        userId:
          "507f1f77bcf86cd799439011",
      });

      expect(
        response.status,
      ).toHaveBeenCalledWith(200);

      expect(
        response.json,
      ).toHaveBeenCalledWith({
        status: "success",

        data: {
          user: publicUser,
        },
      });

      expect(
        next,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que los errores del servicio
   * lleguen al middleware global.
   *
   * Checks that service errors reach
   * the global middleware.
   */
  it(
    "forwards current user errors to next",
    async () => {
      const currentUserError =
        new Error(
          "Current user is unavailable.",
        );

      getCurrentUser.mockRejectedValue(
        currentUserError,
      );

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await meController(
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
        currentUserError,
      );

      expect(
        response.status,
      ).not.toHaveBeenCalled();

      expect(
        response.json,
      ).not.toHaveBeenCalled();
    },
  );
});