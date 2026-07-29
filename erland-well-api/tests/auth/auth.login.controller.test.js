import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula el servicio de autenticación
 * antes de importar el controlador.
 *
 * Mocks the authentication service
 * before importing the controller.
 */
vi.mock(
  "../../src/modules/auth/auth.service.js",
  () => ({
    loginUser: vi.fn(),

  }),
);

/*
 * Simula el servicio encargado de crear
 * los tokens y la sesión persistente.
 *
 * Mocks the service responsible for creating
 * tokens and the persistent session.
 */
vi.mock(
  "../../src/modules/auth/authSession.service.js",
  () => ({
    createAuthenticationSession:
      vi.fn(),
  }),
);

/*
 * Simula el servicio encargado
 * de colocar la cookie httpOnly.
 *
 * Mocks the service responsible
 * for setting the httpOnly cookie.
 */
vi.mock(
  "../../src/modules/auth/refreshCookie.service.js",
  () => ({
    setRefreshTokenCookie: vi.fn(),
  }),
);

import {
  loginUser,
} from "../../src/modules/auth/auth.service.js";

import {
  createAuthenticationSession,
} from "../../src/modules/auth/authSession.service.js";

import {
  loginController,
} from "../../src/modules/auth/auth.controller.js";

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
 * Crea una solicitud Express simulada.
 *
 * Creates a mocked Express request.
 */
function createMockRequest() {
  return {
    body: {
      email: "erland@example.com",
      password:
        "CorrectPassword123!",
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
 * Pruebas del controlador de login.
 *
 * Login controller tests.
 */
describe("Auth login controller", () => {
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
   * Comprueba un inicio de sesión correcto.
   *
   * Checks a successful sign-in.
   */
  it(
    "logs in and returns the access token",
    async () => {
      const publicUser = {
        id: "user-123",
        name: "Erland Ruiz",
        email:
          "erland@example.com",
        role: "viewer",
        companyId: null,
        isActive: true,
      };

      loginUser.mockResolvedValue(
        publicUser,
      );

      createAuthenticationSession
        .mockResolvedValue({
          accessToken:
            "access-token-value",

          refreshToken:
            "refresh-token-value",
        });

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await loginController(
        request,
        response,
        next,
      );

      expect(
        loginUser,
      ).toHaveBeenCalledTimes(1);

      expect(
        loginUser,
      ).toHaveBeenCalledWith({
        email:
          "erland@example.com",

        password:
          "CorrectPassword123!",
      });

      expect(
        createAuthenticationSession,
      ).toHaveBeenCalledWith({
        userId: "user-123",
        role: "viewer",
        companyId: null,

        userAgent:
          "Mozilla/5.0 Test Browser",

        ipAddress:
          "192.168.1.10",
      });

      expect(
        setRefreshTokenCookie,
      ).toHaveBeenCalledWith(
        response,
        "refresh-token-value",
      );

      expect(
        response.status,
      ).toHaveBeenCalledWith(200);

      expect(
        response.json,
      ).toHaveBeenCalledWith({
        status: "success",

        data: {
          user: publicUser,

          accessToken:
            "access-token-value",
        },
      });

      /*
       * El Refresh Token no debe aparecer
       * dentro de la respuesta JSON.
       *
       * The Refresh Token must not appear
       * inside the JSON response.
       */
      const responseData =
        response.json.mock.calls[0][0];

      expect(
        responseData.data.refreshToken,
      ).toBeUndefined();

      expect(
        next,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que un error de credenciales
   * sea enviado al middleware global.
   *
   * Checks that a credentials error
   * is forwarded to the global middleware.
   */
  it(
    "forwards login errors to next",
    async () => {
      const loginError =
        new Error(
          "Invalid credentials.",
        );

      loginUser.mockRejectedValue(
        loginError,
      );

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await loginController(
        request,
        response,
        next,
      );

      expect(
        next,
      ).toHaveBeenCalledWith(
        loginError,
      );

      expect(
        createAuthenticationSession,
      ).not.toHaveBeenCalled();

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
   * Comprueba que un error al crear
   * la sesión también sea propagado.
   *
   * Checks that an error while creating
   * the session is also forwarded.
   */
  it(
    "forwards session creation errors to next",
    async () => {
      const publicUser = {
        id: "user-123",
        name: "Erland Ruiz",
        email:
          "erland@example.com",
        role: "viewer",
        companyId: null,
        isActive: true,
      };

      const sessionError =
        new Error(
          "Session creation failed.",
        );

      loginUser.mockResolvedValue(
        publicUser,
      );

      createAuthenticationSession
        .mockRejectedValue(
          sessionError,
        );

      const request =
        createMockRequest();

      const response =
        createMockResponse();

      const next = vi.fn();

      await loginController(
        request,
        response,
        next,
      );

      expect(
        next,
      ).toHaveBeenCalledWith(
        sessionError,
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
});