import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createAccessToken,
  createRefreshToken,
  TOKEN_TYPES,
  verifyAccessToken,
  verifyRefreshToken,
} from "../../src/modules/auth/token.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Pruebas unitarias del servicio encargado
 * de crear y verificar tokens JWT.
 *
 * Unit tests for the service responsible
 * for creating and verifying JWT tokens.
 */
describe("Token service", () => {
  /*
   * Comprueba que el Access Token contenga
   * la información esperada del usuario.
   *
   * Checks that the Access Token contains
   * the expected user information.
   */
  it(
    "creates and verifies an access token",
    () => {
      const accessToken =
        createAccessToken({
          userId: "user-123",
          role: USER_ROLES.ENGINEER,
          companyId: "company-456",
        });

      expect(accessToken).toEqual(
        expect.any(String),
      );

      const payload =
        verifyAccessToken(
          accessToken,
        );

      expect(payload.sub).toBe(
        "user-123",
      );

      expect(payload.role).toBe(
        USER_ROLES.ENGINEER,
      );

      expect(payload.companyId).toBe(
        "company-456",
      );

      expect(payload.tokenType).toBe(
        TOKEN_TYPES.ACCESS,
      );

      expect(payload.iat).toEqual(
        expect.any(Number),
      );

      expect(payload.exp).toEqual(
        expect.any(Number),
      );

      expect(payload.exp).toBeGreaterThan(
        payload.iat,
      );
    },
  );

  /*
   * Comprueba que companyId pueda ser null
   * mientras el usuario todavía no pertenezca
   * a una compañía.
   *
   * Checks that companyId can be null while
   * the user does not yet belong to a company.
   */
  it(
    "creates an access token without a company",
    () => {
      const accessToken =
        createAccessToken({
          userId: "user-123",
          role: USER_ROLES.OWNER,
        });

      const payload =
        verifyAccessToken(
          accessToken,
        );

      expect(payload.companyId).toBeNull();
    },
  );

  /*
   * Comprueba que el Refresh Token contenga
   * el usuario y el identificador de sesión.
   *
   * Checks that the Refresh Token contains
   * the user and session identifier.
   */
  it(
    "creates and verifies a refresh token",
    () => {
      const refreshToken =
        createRefreshToken({
          userId: "user-123",
          sessionId: "session-789",
        });

      expect(refreshToken).toEqual(
        expect.any(String),
      );

      const payload =
        verifyRefreshToken(
          refreshToken,
        );

      expect(payload.sub).toBe(
        "user-123",
      );

      /*
       * jti es el identificador estándar
       * del token y representa la sesión.
       *
       * jti is the standard token identifier
       * and represents the session.
       */
      expect(payload.jti).toBe(
        "session-789",
      );

      expect(payload.tokenType).toBe(
        TOKEN_TYPES.REFRESH,
      );

      expect(payload.exp).toBeGreaterThan(
        payload.iat,
      );
    },
  );

  /*
   * Comprueba que no puedan crearse Access Tokens
   * con datos obligatorios vacíos.
   *
   * Checks that Access Tokens cannot be created
   * with empty required data.
   */
  it(
    "rejects invalid access token data",
    () => {
      expect(() =>
        createAccessToken({
          userId: "",
          role: USER_ROLES.VIEWER,
        }),
      ).toThrow(
        "userId must be a non-empty string.",
      );

      expect(() =>
        createAccessToken({
          userId: "user-123",
          role: "",
        }),
      ).toThrow(
        "role must be a non-empty string.",
      );

      expect(() =>
        createAccessToken({
          userId: null,
          role: USER_ROLES.VIEWER,
        }),
      ).toThrow(TypeError);
    },
  );

  /*
   * Comprueba que no puedan crearse Refresh Tokens
   * sin usuario o identificador de sesión.
   *
   * Checks that Refresh Tokens cannot be created
   * without a user or session identifier.
   */
  it(
    "rejects invalid refresh token data",
    () => {
      expect(() =>
        createRefreshToken({
          userId: "",
          sessionId: "session-789",
        }),
      ).toThrow(
        "userId must be a non-empty string.",
      );

      expect(() =>
        createRefreshToken({
          userId: "user-123",
          sessionId: "",
        }),
      ).toThrow(
        "sessionId must be a non-empty string.",
      );
    },
  );

  /*
   * Comprueba que no se acepten tokens
   * vacíos o valores inválidos.
   *
   * Checks that empty tokens or invalid
   * values are not accepted.
   */
  it(
    "rejects empty token values",
    () => {
      expect(() =>
        verifyAccessToken(""),
      ).toThrow(
        "Token must be a non-empty string.",
      );

      expect(() =>
        verifyRefreshToken(null),
      ).toThrow(TypeError);
    },
  );

  /*
   * Comprueba que Access Token y Refresh Token
   * no puedan utilizarse de forma intercambiable.
   *
   * Checks that Access Tokens and Refresh Tokens
   * cannot be used interchangeably.
   */
  it(
    "does not allow tokens to be used interchangeably",
    () => {
      const accessToken =
        createAccessToken({
          userId: "user-123",
          role: USER_ROLES.VIEWER,
        });

      const refreshToken =
        createRefreshToken({
          userId: "user-123",
          sessionId: "session-789",
        });

      expect(() =>
        verifyRefreshToken(
          accessToken,
        ),
      ).toThrow();

      expect(() =>
        verifyAccessToken(
          refreshToken,
        ),
      ).toThrow();
    },
  );

  /*
   * Comprueba que un token modificado después
   * de su creación sea rechazado.
   *
   * Checks that a token modified after
   * creation is rejected.
   */
  it(
    "rejects a modified token",
    () => {
      const accessToken =
        createAccessToken({
          userId: "user-123",
          role: USER_ROLES.OWNER,
        });

      const modifiedToken =
        `${accessToken.slice(0, -1)}x`;

      expect(() =>
        verifyAccessToken(
          modifiedToken,
        ),
      ).toThrow();
    },
  );
});