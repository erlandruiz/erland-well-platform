import { Types } from "mongoose";

import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Simula el servicio que guarda sesiones
 * antes de importar authSession.service.js.
 *
 * Mocks the service that stores sessions
 * before importing authSession.service.js.
 */
vi.mock("../../src/modules/auth/refreshSession.service.js", () => ({
  createRefreshSession: vi.fn(),
}));

import { createRefreshSession } from "../../src/modules/auth/refreshSession.service.js";

import { createAuthenticationSession } from "../../src/modules/auth/authSession.service.js";

import {
  verifyAccessToken,
  verifyRefreshToken,
} from "../../src/modules/auth/token.service.js";

import { USER_ROLES } from "../../src/modules/users/user.constants.js";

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
 * Pruebas del servicio encargado de crear
 * una sesión completa de autenticación.
 *
 * Tests for the service responsible for creating
 * a complete authentication session.
 */
describe("Authentication session service", () => {
  /*
   * Limpia el historial del servicio simulado
   * antes de cada prueba.
   *
   * Clears the mocked service history
   * before each test.
   */
  beforeEach(() => {
    vi.clearAllMocks();

    createRefreshSession.mockResolvedValue({});
  });

  /*
   * Comprueba que se generen ambos tokens
   * y se prepare una sesión persistente.
   *
   * Checks that both tokens are generated
   * and a persistent session is prepared.
   */
  it("creates access and refresh tokens with a persistent session", async () => {
    const userId = createObjectIdString();

    const companyId = createObjectIdString();

    const result = await createAuthenticationSession({
      userId,
      role: USER_ROLES.ENGINEER,
      companyId,
      userAgent: "Mozilla/5.0 Test Browser",
      ipAddress: "192.168.1.10",
    });

    expect(result.accessToken).toEqual(expect.any(String));

    expect(result.refreshToken).toEqual(expect.any(String));

    expect(result.sessionId).toEqual(expect.any(String));

    expect(Types.ObjectId.isValid(result.sessionId)).toBe(true);

    /*
     * Comprueba la información incluida
     * en el Access Token.
     *
     * Checks the information included
     * in the Access Token.
     */
    const accessPayload = verifyAccessToken(result.accessToken);

    expect(accessPayload.sub).toBe(userId);

    expect(accessPayload.role).toBe(USER_ROLES.ENGINEER);

    expect(accessPayload.companyId).toBe(companyId);

    /*
     * Comprueba el usuario y la sesión
     * incluidos en el Refresh Token.
     *
     * Checks the user and session included
     * in the Refresh Token.
     */
    const refreshPayload = verifyRefreshToken(result.refreshToken);

    expect(refreshPayload.sub).toBe(userId);

    expect(result.sessionId).toBe(refreshPayload.jti);

    expect(Types.ObjectId.isValid(refreshPayload.jti)).toBe(true);

    expect(createRefreshSession).toHaveBeenCalledTimes(1);

    const sessionData = createRefreshSession.mock.calls[0][0];

    expect(sessionData).toEqual({
      sessionId: refreshPayload.jti,

      userId,

      refreshToken: result.refreshToken,

      expiresAt: expect.any(Date),

      userAgent: "Mozilla/5.0 Test Browser",

      ipAddress: "192.168.1.10",
    });

    /*
     * La fecha almacenada debe coincidir
     * con la expiración del Refresh Token.
     *
     * The stored date must match
     * the Refresh Token expiration.
     */
    expect(sessionData.expiresAt.getTime()).toBe(refreshPayload.exp * 1000);

    expect(sessionData.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  /*
   * Comprueba que una sesión pueda crearse
   * sin una empresa asociada.
   *
   * Checks that a session can be created
   * without an associated company.
   */
  it("creates a session without a company", async () => {
    const userId = createObjectIdString();

    const result = await createAuthenticationSession({
      userId,
      role: USER_ROLES.OWNER,
    });

    const accessPayload = verifyAccessToken(result.accessToken);

    expect(accessPayload.companyId).toBeNull();

    expect(createRefreshSession).toHaveBeenCalledWith(
      expect.objectContaining({
        userId,
        userAgent: null,
        ipAddress: null,
      }),
    );
  });

  /*
   * Comprueba que un userId inválido
   * sea rechazado antes de crear tokens.
   *
   * Checks that an invalid userId
   * is rejected before creating tokens.
   */
  it("rejects an invalid userId", async () => {
    await expect(
      createAuthenticationSession({
        userId: "invalid-user-id",
        role: USER_ROLES.VIEWER,
      }),
    ).rejects.toThrow("userId must be a valid ObjectId.");

    expect(createRefreshSession).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que un companyId inválido
   * sea rechazado.
   *
   * Checks that an invalid companyId
   * is rejected.
   */
  it("rejects an invalid companyId", async () => {
    await expect(
      createAuthenticationSession({
        userId: createObjectIdString(),

        role: USER_ROLES.ENGINEER,

        companyId: "invalid-company-id",
      }),
    ).rejects.toThrow("companyId must be a valid ObjectId.");

    expect(createRefreshSession).not.toHaveBeenCalled();
  });

  /*
   * Comprueba que el rol sea obligatorio
   * y no pueda estar vacío.
   *
   * Checks that the role is required
   * and cannot be empty.
   */
  it("rejects an empty role", async () => {
    await expect(
      createAuthenticationSession({
        userId: createObjectIdString(),
        role: "",
      }),
    ).rejects.toThrow("role must be a non-empty string.");

    await expect(
      createAuthenticationSession({
        userId: createObjectIdString(),
        role: null,
      }),
    ).rejects.toThrow(TypeError);

    expect(createRefreshSession).not.toHaveBeenCalled();
  });
});
