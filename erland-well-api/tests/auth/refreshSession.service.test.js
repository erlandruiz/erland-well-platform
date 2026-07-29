import { Types } from "mongoose";

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import RefreshSession from "../../src/modules/auth/refreshSession.model.js";

import {
  createRefreshSession,
  findActiveRefreshSession,
  revokeRefreshSession,
} from "../../src/modules/auth/refreshSession.service.js";

import {
  createTokenDigest,
} from "../../src/modules/auth/tokenDigest.service.js";

/*
 * Restaura las funciones simuladas después
 * de cada prueba.
 *
 * Restores mocked functions after
 * each test.
 */
afterEach(() => {
  vi.restoreAllMocks();
});

/*
 * Genera identificadores ObjectId válidos
 * para las pruebas.
 *
 * Generates valid ObjectId identifiers
 * for the tests.
 */
function createObjectIdString() {
  return new Types.ObjectId().toString();
}

/*
 * Pruebas unitarias del servicio encargado
 * de administrar sesiones persistentes.
 *
 * Unit tests for the service responsible
 * for managing persistent sessions.
 */
describe("Refresh session service", () => {
  /*
   * Comprueba que una sesión sea creada
   * almacenando solamente la huella del token.
   *
   * Checks that a session is created
   * by storing only the token digest.
   */
  it(
    "creates a refresh session with a token digest",
    async () => {
      const sessionId =
        createObjectIdString();

      const userId =
        createObjectIdString();

      const refreshToken =
        "example-refresh-token";

      const expiresAt = new Date(
        Date.now() +
          7 * 24 * 60 * 60 * 1000,
      );

      const createdSession = {
        _id: sessionId,
        userId,
      };

      const createSpy = vi
        .spyOn(
          RefreshSession,
          "create",
        )
        .mockResolvedValue(
          createdSession,
        );

      const result =
        await createRefreshSession({
          sessionId,
          userId,
          refreshToken,
          expiresAt,
          userAgent:
            "Mozilla/5.0 Test Browser",
          ipAddress:
            "192.168.1.10",
        });

      expect(result).toBe(
        createdSession,
      );

      expect(createSpy).toHaveBeenCalledWith({
        _id: sessionId,
        userId,
        tokenDigest:
          createTokenDigest(
            refreshToken,
          ),
        expiresAt,
        userAgent:
          "Mozilla/5.0 Test Browser",
        ipAddress:
          "192.168.1.10",
      });

      /*
       * Confirma que el token original
       * no sea enviado al modelo.
       *
       * Confirms that the original token
       * is not sent to the model.
       */
      const createdData =
        createSpy.mock.calls[0][0];

      expect(
        createdData.refreshToken,
      ).toBeUndefined();

      expect(
        createdData.tokenDigest,
      ).not.toBe(refreshToken);
    },
  );

  /*
   * Comprueba que los identificadores inválidos
   * sean rechazados antes de usar Mongoose.
   *
   * Checks that invalid identifiers are rejected
   * before using Mongoose.
   */
  it(
    "rejects invalid identifiers when creating a session",
    async () => {
      const createSpy = vi.spyOn(
        RefreshSession,
        "create",
      );

      await expect(
        createRefreshSession({
          sessionId:
            "invalid-session-id",
          userId:
            createObjectIdString(),
          refreshToken:
            "refresh-token",
          expiresAt: new Date(
            Date.now() + 60_000,
          ),
        }),
      ).rejects.toThrow(
        "sessionId must be a valid ObjectId.",
      );

      await expect(
        createRefreshSession({
          sessionId:
            createObjectIdString(),
          userId:
            "invalid-user-id",
          refreshToken:
            "refresh-token",
          expiresAt: new Date(
            Date.now() + 60_000,
          ),
        }),
      ).rejects.toThrow(
        "userId must be a valid ObjectId.",
      );

      expect(
        createSpy,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que una sesión no pueda
   * crearse con una fecha vencida.
   *
   * Checks that a session cannot
   * be created with an expired date.
   */
  it(
    "rejects a past expiration date",
    async () => {
      await expect(
        createRefreshSession({
          sessionId:
            createObjectIdString(),
          userId:
            createObjectIdString(),
          refreshToken:
            "refresh-token",
          expiresAt: new Date(
            Date.now() - 60_000,
          ),
        }),
      ).rejects.toThrow(
        "expiresAt must be a future date.",
      );
    },
  );

  /*
   * Comprueba la búsqueda de una sesión
   * vigente y no revocada.
   *
   * Checks the search for a session
   * that is active and not revoked.
   */
  it(
    "finds an active refresh session",
    async () => {
      const sessionId =
        createObjectIdString();

      const userId =
        createObjectIdString();

      const storedSession = {
        _id: sessionId,
        userId,
        tokenDigest:
          "a".repeat(64),
      };

      const exec = vi
        .fn()
        .mockResolvedValue(
          storedSession,
        );

      const select = vi
        .fn()
        .mockReturnValue({
          exec,
        });

      const findOneSpy = vi
        .spyOn(
          RefreshSession,
          "findOne",
        )
        .mockReturnValue({
          select,
        });

      const result =
        await findActiveRefreshSession({
          sessionId,
          userId,
        });

      expect(result).toBe(
        storedSession,
      );

      expect(
        findOneSpy,
      ).toHaveBeenCalledWith({
        _id: sessionId,
        userId,
        revokedAt: null,
        expiresAt: {
          $gt: expect.any(Date),
        },
      });

      expect(
        select,
      ).toHaveBeenCalledWith(
        "+tokenDigest",
      );

      expect(exec).toHaveBeenCalledTimes(1);
    },
  );

  /*
   * Comprueba que la búsqueda rechace
   * identificadores inválidos.
   *
   * Checks that the search rejects
   * invalid identifiers.
   */
  it(
    "rejects invalid identifiers when finding a session",
    async () => {
      const findOneSpy = vi.spyOn(
        RefreshSession,
        "findOne",
      );

      await expect(
        findActiveRefreshSession({
          sessionId: "invalid",
          userId:
            createObjectIdString(),
        }),
      ).rejects.toThrow(
        "sessionId must be a valid ObjectId.",
      );

      expect(
        findOneSpy,
      ).not.toHaveBeenCalled();
    },
  );

  /*
   * Comprueba que una sesión activa
   * pueda ser revocada.
   *
   * Checks that an active session
   * can be revoked.
   */
  it(
    "revokes a refresh session",
    async () => {
      const sessionId =
        createObjectIdString();

      const revokedSession = {
        _id: sessionId,
        revokedAt: new Date(),
      };

      const exec = vi
        .fn()
        .mockResolvedValue(
          revokedSession,
        );

      const updateSpy = vi
        .spyOn(
          RefreshSession,
          "findOneAndUpdate",
        )
        .mockReturnValue({
          exec,
        });

      const result =
        await revokeRefreshSession({
          sessionId,
        });

      expect(result).toBe(
        revokedSession,
      );

      expect(
        updateSpy,
      ).toHaveBeenCalledWith(
        {
          _id: sessionId,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt:
              expect.any(Date),
            replacedBySessionId:
              null,
          },
        },
        {
          returnDocument: "after",
        },
      );

      expect(exec).toHaveBeenCalledTimes(1);
    },
  );

  /*
   * Comprueba que durante la rotación pueda
   * registrarse la sesión de reemplazo.
   *
   * Checks that the replacement session can
   * be recorded during rotation.
   */
  it(
    "records the replacement session when revoking",
    async () => {
      const sessionId =
        createObjectIdString();

      const replacementSessionId =
        createObjectIdString();

      const exec = vi
        .fn()
        .mockResolvedValue({});

      const updateSpy = vi
        .spyOn(
          RefreshSession,
          "findOneAndUpdate",
        )
        .mockReturnValue({
          exec,
        });

      await revokeRefreshSession({
        sessionId,
        replacedBySessionId:
          replacementSessionId,
      });

      expect(
        updateSpy,
      ).toHaveBeenCalledWith(
        {
          _id: sessionId,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt:
              expect.any(Date),
            replacedBySessionId:
              replacementSessionId,
          },
        },
        {
          returnDocument: "after",
        },
      );
    },
  );

  /*
   * Comprueba que no se pueda revocar
   * una sesión con identificadores inválidos.
   *
   * Checks that a session cannot be revoked
   * with invalid identifiers.
   */
  it(
    "rejects invalid identifiers when revoking a session",
    async () => {
      const updateSpy = vi.spyOn(
        RefreshSession,
        "findOneAndUpdate",
      );

      await expect(
        revokeRefreshSession({
          sessionId: "invalid",
        }),
      ).rejects.toThrow(
        "sessionId must be a valid ObjectId.",
      );

      await expect(
        revokeRefreshSession({
          sessionId:
            createObjectIdString(),
          replacedBySessionId:
            "invalid",
        }),
      ).rejects.toThrow(
        "replacedBySessionId must be a valid ObjectId.",
      );

      expect(
        updateSpy,
      ).not.toHaveBeenCalled();
    },
  );
});