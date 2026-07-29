import request from "supertest";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula el servicio de autenticación
 * antes de importar app.js.
 *
 * Mocks the authentication service
 * before importing app.js.
 */
vi.mock(
  "../../src/modules/auth/auth.service.js",
  () => ({
    loginUser: vi.fn(),
    registerUser: vi.fn(),
  }),
);

/*
 * Simula la creación de tokens
 * y de la sesión persistente.
 *
 * Mocks token and persistent
 * session creation.
 */
vi.mock(
  "../../src/modules/auth/authSession.service.js",
  () => ({
    createAuthenticationSession:
      vi.fn(),
  }),
);

import app from "../../src/app.js";

import { env } from "../../src/config/env.js";

import {
  AppError,
} from "../../src/errors/AppError.js";

import {
  loginUser,
} from "../../src/modules/auth/auth.service.js";

import {
  createAuthenticationSession,
} from "../../src/modules/auth/authSession.service.js";

/*
 * Pruebas de integración del inicio
 * de sesión dentro de app.js.
 *
 * Integration tests for sign-in
 * inside app.js.
 */
describe("POST /api/auth/login", () => {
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
   * Comprueba el flujo exitoso completo.
   *
   * Checks the complete successful flow.
   */
  it(
    "logs in through the main application",
    async () => {
      const publicUser = {
        id:
          "507f1f77bcf86cd799439011",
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

      const response = await request(app)
        .post("/api/auth/login")
        .set(
          "User-Agent",
          "Mozilla/5.0 Test Browser",
        )
        .send({
          email:
            "  ERLAND@EXAMPLE.COM  ",

          password:
            "CorrectPassword123!",
        });

      expect(
        response.statusCode,
      ).toBe(200);

      /*
       * Confirma que Zod normalizó
       * el correo antes del servicio.
       *
       * Confirms that Zod normalized
       * the email before the service.
       */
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
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          userId:
            publicUser.id,

          role:
            publicUser.role,

          companyId: null,

          userAgent:
            "Mozilla/5.0 Test Browser",

          ipAddress:
            expect.any(String),
        }),
      );

      expect(response.body).toEqual({
        status: "success",

        data: {
          user: publicUser,

          accessToken:
            "access-token-value",
        },
      });

      /*
       * El Refresh Token nunca debe aparecer
       * dentro de la respuesta JSON.
       *
       * The Refresh Token must never appear
       * inside the JSON response.
       */
      expect(
        response.body.data.refreshToken,
      ).toBeUndefined();

      /*
       * Comprueba que Express haya enviado
       * una cookie en la respuesta.
       *
       * Checks that Express sent
       * a cookie in the response.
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
        "refresh-token-value",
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
   * Comprueba que Zod detenga datos inválidos
   * antes de ejecutar los servicios.
   *
   * Checks that Zod stops invalid data
   * before executing the services.
   */
  it(
    "rejects invalid login data",
    async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "invalid-email",
          password: "",
        });

      expect(
        response.statusCode,
      ).toBe(422);

      expect(response.body.code).toBe(
        "VALIDATION_ERROR",
      );

      expect(
        loginUser,
      ).not.toHaveBeenCalled();

      expect(
        createAuthenticationSession,
      ).not.toHaveBeenCalled();

      expect(
        response.headers["set-cookie"],
      ).toBeUndefined();
    },
  );

  /*
   * Comprueba que las credenciales incorrectas
   * produzcan una respuesta HTTP 401.
   *
   * Checks that incorrect credentials
   * produce an HTTP 401 response.
   */
  it(
    "returns HTTP 401 for invalid credentials",
    async () => {
      loginUser.mockRejectedValue(
        new AppError({
          message:
            "The email or password is incorrect.",

          statusCode: 401,

          code:
            "INVALID_CREDENTIALS",
        }),
      );

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email:
            "erland@example.com",

          password:
            "IncorrectPassword123!",
        });

      expect(
        response.statusCode,
      ).toBe(401);

      expect(response.body).toEqual({
        status: "error",

        code:
          "INVALID_CREDENTIALS",

        message:
          "The email or password is incorrect.",
      });

      expect(
        createAuthenticationSession,
      ).not.toHaveBeenCalled();

      expect(
        response.headers["set-cookie"],
      ).toBeUndefined();
    },
  );
});