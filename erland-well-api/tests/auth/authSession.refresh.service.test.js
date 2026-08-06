import { Types } from "mongoose";

import {
  afterEach,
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

import User from "../../src/modules/users/user.model.js";

import {
  refreshAuthenticationSession,
} from "../../src/modules/auth/authSession.service.js";

import {
  createRefreshSession,
  findActiveRefreshSession,
  revokeRefreshSession,
} from "../../src/modules/auth/refreshSession.service.js";

import {
  createTokenDigest,
} from "../../src/modules/auth/tokenDigest.service.js";

import {
  createRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../../src/modules/auth/token.service.js";

import {
  USER_ROLES,
} from "../../src/modules/users/user.constants.js";

/*
 * Genera un identificador ObjectId válido.
 *
 * Generates a valid ObjectId identifier.
 */
function createObjectIdString() {
  return new Types.ObjectId().toString();
}

/*
 * Simula la consulta del usuario activo.
 *
 * Mocks the active user query.
 */
function mockActiveUserQuery(resolvedValue) {
  const exec = vi
    .fn()
    .mockResolvedValue(resolvedValue);

  const select = vi
    .fn()
    .mockReturnValue({
      exec,
    });

  const findOneSpy = vi
    .spyOn(User, "findOne")
    .mockReturnValue({
      select,
    });

  return {
    exec,
    findOneSpy,
    select,
  };
}

/*
 * Crea un Refresh Token válido
 * para una sesión existente.
 *
 * Creates a valid Refresh Token
 * for an existing session.
 */
function createCurrentRefreshToken({
  userId,
  sessionId,
}) {
  return createRefreshToken({
    userId,
    sessionId,
  });
}

describe(
  "Refresh authentication session",
  () => {
    beforeEach(() => {
      vi.clearAllMocks();

      createRefreshSession.mockResolvedValue(
        {},
      );

      revokeRefreshSession.mockResolvedValue(
        {},
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    /*
     * Comprueba una rotación correcta.
     *
     * Checks a successful rotation.
     */
    it(
      "rotates a valid refresh session",
      async () => {
        const userId =
          createObjectIdString();

        const currentSessionId =
          createObjectIdString();

        const companyId =
          createObjectIdString();

        const currentRefreshToken =
          createCurrentRefreshToken({
            userId,
            sessionId:
              currentSessionId,
          });

        findActiveRefreshSession
          .mockResolvedValue({
            _id: currentSessionId,

            tokenDigest:
              createTokenDigest(
                currentRefreshToken,
              ),
          });

        const {
          exec,
          findOneSpy,
          select,
        } = mockActiveUserQuery({
          _id:
            new Types.ObjectId(userId),

          role:
            USER_ROLES.ENGINEER,

          companyId:
            new Types.ObjectId(
              companyId,
            ),
        });

        const result =
          await refreshAuthenticationSession({
            refreshToken:
              currentRefreshToken,

            userAgent:
              "Mozilla/5.0 Test Browser",

            ipAddress:
              "192.168.1.10",
          });

        expect(result.accessToken).toEqual(
          expect.any(String),
        );

        expect(result.refreshToken).toEqual(
          expect.any(String),
        );

        expect(result.sessionId).toEqual(
          expect.any(String),
        );

        expect(
          Types.ObjectId.isValid(
            result.sessionId,
          ),
        ).toBe(true);

        /*
         * Comprueba el nuevo Access Token.
         *
         * Checks the new Access Token.
         */
        const accessPayload =
          verifyAccessToken(
            result.accessToken,
          );

        expect(accessPayload.sub).toBe(
          userId,
        );

        expect(accessPayload.role).toBe(
          USER_ROLES.ENGINEER,
        );

        expect(
          accessPayload.companyId,
        ).toBe(companyId);

        /*
         * Comprueba el nuevo Refresh Token.
         *
         * Checks the new Refresh Token.
         */
        const newRefreshPayload =
          verifyRefreshToken(
            result.refreshToken,
          );

        expect(newRefreshPayload.sub).toBe(
          userId,
        );

        expect(newRefreshPayload.jti).toBe(
          result.sessionId,
        );

        expect(
          newRefreshPayload.jti,
        ).not.toBe(
          currentSessionId,
        );

        expect(
          findActiveRefreshSession,
        ).toHaveBeenCalledWith({
          sessionId:
            currentSessionId,

          userId,
        });

        expect(
          findOneSpy,
        ).toHaveBeenCalledWith({
          _id: userId,
          isActive: true,
          isDeleted: false,
        });

        expect(
          select,
        ).toHaveBeenCalledWith(
          "_id role companyId",
        );

        expect(
          exec,
        ).toHaveBeenCalledTimes(1);

        /*
         * Comprueba la creación de la
         * nueva sesión persistente.
         *
         * Checks creation of the new
         * persistent session.
         */
        expect(
          createRefreshSession,
        ).toHaveBeenCalledWith(
          expect.objectContaining({
            sessionId:
              result.sessionId,

            userId,

            refreshToken:
              result.refreshToken,

            expiresAt:
              expect.any(Date),

            userAgent:
              "Mozilla/5.0 Test Browser",

            ipAddress:
              "192.168.1.10",
          }),
        );

        /*
         * La sesión anterior debe registrar
         * cuál sesión la reemplazó.
         *
         * The previous session must record
         * which session replaced it.
         */
        expect(
          revokeRefreshSession,
        ).toHaveBeenCalledWith({
          sessionId:
            currentSessionId,

          replacedBySessionId:
            result.sessionId,
        });
      },
    );

    /*
     * Comprueba que un token malformado
     * sea rechazado.
     *
     * Checks that a malformed token
     * is rejected.
     */
    it(
      "rejects an invalid refresh token",
      async () => {
        await expect(
          refreshAuthenticationSession({
            refreshToken:
              "invalid-refresh-token",
          }),
        ).rejects.toMatchObject({
          name: "AppError",

          statusCode: 401,

          code:
            "INVALID_REFRESH_TOKEN",

          message:
            "The refresh token is invalid or expired.",
        });

        expect(
          findActiveRefreshSession,
        ).not.toHaveBeenCalled();

        expect(
          createRefreshSession,
        ).not.toHaveBeenCalled();

        expect(
          revokeRefreshSession,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba identificadores inválidos
     * dentro de un token firmado.
     *
     * Checks invalid identifiers inside
     * a signed token.
     */
    it(
      "rejects invalid token identifiers",
      async () => {
        const refreshToken =
          createRefreshToken({
            userId:
              "invalid-user-id",

            sessionId:
              "invalid-session-id",
          });

        await expect(
          refreshAuthenticationSession({
            refreshToken,
          }),
        ).rejects.toMatchObject({
          statusCode: 401,

          code:
            "INVALID_REFRESH_TOKEN",
        });

        expect(
          findActiveRefreshSession,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una sesión inexistente
     * o vencida sea rechazada.
     *
     * Checks that a missing or expired
     * session is rejected.
     */
    it(
      "rejects a missing active session",
      async () => {
        const userId =
          createObjectIdString();

        const sessionId =
          createObjectIdString();

        const refreshToken =
          createCurrentRefreshToken({
            userId,
            sessionId,
          });

        findActiveRefreshSession
          .mockResolvedValue(null);

        await expect(
          refreshAuthenticationSession({
            refreshToken,
          }),
        ).rejects.toMatchObject({
          statusCode: 401,

          code:
            "INVALID_REFRESH_TOKEN",
        });

        expect(
          createRefreshSession,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que el token coincida
     * con la huella almacenada.
     *
     * Checks that the token matches
     * the stored digest.
     */
    it(
      "rejects a token digest mismatch",
      async () => {
        const userId =
          createObjectIdString();

        const sessionId =
          createObjectIdString();

        const refreshToken =
          createCurrentRefreshToken({
            userId,
            sessionId,
          });

        findActiveRefreshSession
          .mockResolvedValue({
            tokenDigest:
              createTokenDigest(
                "another-refresh-token",
              ),
          });

        const findOneSpy = vi.spyOn(
          User,
          "findOne",
        );

        await expect(
          refreshAuthenticationSession({
            refreshToken,
          }),
        ).rejects.toMatchObject({
          statusCode: 401,

          code:
            "INVALID_REFRESH_TOKEN",
        });

        expect(
          findOneSpy,
        ).not.toHaveBeenCalled();

        expect(
          createRefreshSession,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba que una cuenta desactivada
     * no pueda renovar su sesión.
     *
     * Checks that a disabled account
     * cannot renew its session.
     */
    it(
      "revokes the session when the user is unavailable",
      async () => {
        const userId =
          createObjectIdString();

        const sessionId =
          createObjectIdString();

        const refreshToken =
          createCurrentRefreshToken({
            userId,
            sessionId,
          });

        findActiveRefreshSession
          .mockResolvedValue({
            tokenDigest:
              createTokenDigest(
                refreshToken,
              ),
          });

        mockActiveUserQuery(null);

        await expect(
          refreshAuthenticationSession({
            refreshToken,
          }),
        ).rejects.toMatchObject({
          statusCode: 401,

          code:
            "INVALID_REFRESH_TOKEN",
        });

        expect(
          revokeRefreshSession,
        ).toHaveBeenCalledWith({
          sessionId,
        });

        expect(
          createRefreshSession,
        ).not.toHaveBeenCalled();
      },
    );

    /*
     * Comprueba una posible carrera donde
     * otra solicitud ya rotó la sesión.
     *
     * Checks a possible race where another
     * request already rotated the session.
     */
    it(
      "revokes the new session when the previous session was already used",
      async () => {
        const userId =
          createObjectIdString();

        const sessionId =
          createObjectIdString();

        const refreshToken =
          createCurrentRefreshToken({
            userId,
            sessionId,
          });

        findActiveRefreshSession
          .mockResolvedValue({
            tokenDigest:
              createTokenDigest(
                refreshToken,
              ),
          });

        mockActiveUserQuery({
          _id:
            new Types.ObjectId(userId),

          role:
            USER_ROLES.VIEWER,

          companyId: null,
        });

        /*
         * Primera revocación:
         * la sesión anterior ya no estaba activa.
         *
         * Segunda revocación:
         * se elimina la nueva sesión creada.
         */
        revokeRefreshSession
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({});

        await expect(
          refreshAuthenticationSession({
            refreshToken,
          }),
        ).rejects.toMatchObject({
          statusCode: 401,

          code:
            "INVALID_REFRESH_TOKEN",
        });

        expect(
          createRefreshSession,
        ).toHaveBeenCalledTimes(1);

        const newSessionId =
          createRefreshSession.mock
            .calls[0][0].sessionId;

        expect(
          revokeRefreshSession,
        ).toHaveBeenNthCalledWith(
          1,
          {
            sessionId,

            replacedBySessionId:
              newSessionId,
          },
        );

        expect(
          revokeRefreshSession,
        ).toHaveBeenNthCalledWith(
          2,
          {
            sessionId:
              newSessionId,
          },
        );
      },
    );
  },
);