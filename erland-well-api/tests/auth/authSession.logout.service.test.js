import { Types } from "mongoose";

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

/*
 * Simula las operaciones persistentes
 * de las sesiones.
 *
 * Mocks persistent session operations.
 */
vi.mock(
  "../../src/modules/auth/refreshSession.service.js",
  () => ({
    createRefreshSession: vi.fn(),

    findActiveRefreshSession: vi.fn(),

    revokeRefreshSession: vi.fn(),
  }),
);

import {
  revokeAuthenticationSession,
} from "../../src/modules/auth/authSession.service.js";

import {
  revokeRefreshSession,
} from "../../src/modules/auth/refreshSession.service.js";

import {
  createRefreshToken,
} from "../../src/modules/auth/token.service.js";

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
 * Pruebas del cierre de sesión.
 *
 * Sign-out tests.
 */
describe("Revoke authentication session", () => {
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
   * Comprueba que una sesión válida
   * pueda ser revocada.
   *
   * Checks that a valid session
   * can be revoked.
   */
  it(
    "revokes a valid authentication session",
    async () => {
      const userId =
        createObjectIdString();

      const sessionId =
        createObjectIdString();

      const refreshToken =
        createRefreshToken({
          userId,
          sessionId,
        });

      revokeRefreshSession
        .mockResolvedValue({
          _id: sessionId,
          revokedAt: new Date(),
        });

      const wasRevoked =
        await revokeAuthenticationSession({
          refreshToken,
        });

      expect(wasRevoked).toBe(true);

      expect(
        revokeRefreshSession,
      ).toHaveBeenCalledTimes(1);

      expect(
        revokeRefreshSession,
      ).toHaveBeenCalledWith({
        sessionId,
      });
    },
  );

  /*
   * Comprueba que la ausencia del token
   * no produzca un error.
   *
   * Checks that a missing token
   * does not produce an error.
   */
  it(
    "returns false when the refresh token is missing",
    async () => {
      await expect(
        revokeAuthenticationSession({
          refreshToken: undefined,
        }),
      ).resolves.toBe(false);

      await expect(
        revokeAuthenticationSession({
          refreshToken: "",
        }),
      ).resolves.toBe(false);

      await expect(
        revokeAuthenticationSession({
          refreshToken: "   ",
        }),
      ).resolves.toBe(false);

      expect(
        revokeRefreshSession,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que un token malformado
   * sea ignorado de manera segura.
   *
   * Checks that a malformed token
   * is safely ignored.
   */
  it(
    "returns false for an invalid refresh token",
    async () => {
      const wasRevoked =
        await revokeAuthenticationSession({
          refreshToken:
            "invalid-refresh-token",
        });

      expect(wasRevoked).toBe(false);

      expect(
        revokeRefreshSession,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba identificadores inválidos
   * dentro de un token correctamente firmado.
   *
   * Checks invalid identifiers inside
   * a correctly signed token.
   */
  it(
    "returns false for invalid token identifiers",
    async () => {
      const refreshToken =
        createRefreshToken({
          userId:
            "invalid-user-id",

          sessionId:
            "invalid-session-id",
        });

      const wasRevoked =
        await revokeAuthenticationSession({
          refreshToken,
        });

      expect(wasRevoked).toBe(false);

      expect(
        revokeRefreshSession,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba el comportamiento cuando
   * la sesión ya estaba revocada.
   *
   * Checks the behavior when
   * the session was already revoked.
   */
  it(
    "returns false when the session was already revoked",
    async () => {
      const userId =
        createObjectIdString();

      const sessionId =
        createObjectIdString();

      const refreshToken =
        createRefreshToken({
          userId,
          sessionId,
        });

      revokeRefreshSession
        .mockResolvedValue(null);

      const wasRevoked =
        await revokeAuthenticationSession({
          refreshToken,
        });

      expect(wasRevoked).toBe(false);

      expect(
        revokeRefreshSession,
      ).toHaveBeenCalledWith({
        sessionId,
      });
    },
  );
});