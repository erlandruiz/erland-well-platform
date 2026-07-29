import {
  Types,
} from "mongoose";

import {
  describe,
  expect,
  it,
} from "vitest";

import RefreshSession from "../../src/modules/auth/refreshSession.model.js";

/*
 * Ejecuta la validación asíncrona y devuelve
 * el error producido por Mongoose.
 *
 * Runs asynchronous validation and returns
 * the error produced by Mongoose.
 */
async function getValidationError(
  document,
) {
  try {
    await document.validate();

    return null;
  } catch (error) {
    return error;
  }
}

/*
 * Crea los datos mínimos necesarios
 * para construir una sesión válida.
 *
 * Creates the minimum data required
 * to build a valid session.
 */
function createValidSessionData() {
  return {
    userId: new Types.ObjectId(),

    tokenDigest:
      "sha256-example-refresh-token-digest",

    expiresAt: new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ),
  };
}

/*
 * Pruebas unitarias del modelo utilizado
 * para almacenar sesiones de Refresh Token.
 *
 * Unit tests for the model used
 * to store Refresh Token sessions.
 */
describe("RefreshSession model", () => {
  /*
   * Comprueba que una sesión válida
   * supere la validación del esquema.
   *
   * Checks that a valid session
   * passes schema validation.
   */
  it(
    "validates a correct refresh session",
    async () => {
      const session =
        new RefreshSession(
          createValidSessionData(),
        );

      await expect(
        session.validate(),
      ).resolves.toBeUndefined();
    },
  );

  /*
   * Comprueba los valores predeterminados
   * utilizados por una sesión nueva.
   *
   * Checks the default values
   * used by a new session.
   */
  it(
    "uses the expected default values",
    () => {
      const session =
        new RefreshSession(
          createValidSessionData(),
        );

      expect(
        session.revokedAt,
      ).toBeNull();

      expect(
        session.replacedBySessionId,
      ).toBeNull();

      expect(
        session.lastUsedAt,
      ).toBeNull();

      expect(
        session.userAgent,
      ).toBeNull();

      expect(
        session.ipAddress,
      ).toBeNull();
    },
  );

  /*
   * Comprueba que los campos obligatorios
   * generen errores cuando están ausentes.
   *
   * Checks that required fields produce
   * errors when they are missing.
   */
  it(
    "requires userId, tokenDigest, and expiresAt",
    async () => {
      const session =
        new RefreshSession({});

      const validationError =
        await getValidationError(
          session,
        );

      expect(
        validationError,
      ).toBeDefined();

      expect(
        validationError.errors.userId,
      ).toBeDefined();

      expect(
        validationError.errors.tokenDigest,
      ).toBeDefined();

      expect(
        validationError.errors.expiresAt,
      ).toBeDefined();
    },
  );

  /*
   * Comprueba que la información del cliente
   * sea normalizada eliminando espacios externos.
   *
   * Checks that client information is normalized
   * by removing surrounding spaces.
   */
  it(
    "normalizes client information",
    () => {
      const session =
        new RefreshSession({
          ...createValidSessionData(),

          userAgent:
            "  Mozilla/5.0 Test Browser  ",

          ipAddress:
            "  192.168.1.10  ",
        });

      expect(
        session.userAgent,
      ).toBe(
        "Mozilla/5.0 Test Browser",
      );

      expect(
        session.ipAddress,
      ).toBe(
        "192.168.1.10",
      );
    },
  );

  /*
   * Comprueba que tokenDigest permanezca
   * oculto en consultas normales.
   *
   * Checks that tokenDigest remains hidden
   * in normal queries.
   */
  it(
    "hides tokenDigest by default",
    () => {
      const tokenDigestPath =
        RefreshSession.schema.path(
          "tokenDigest",
        );

      expect(
        tokenDigestPath.options.select,
      ).toBe(false);
    },
  );

  /*
   * Comprueba que el modelo utilice
   * la colección configurada.
   *
   * Checks that the model uses
   * the configured collection.
   */
  it(
    "uses the refresh_sessions collection",
    () => {
      expect(
        RefreshSession.collection.name,
      ).toBe(
        "refresh_sessions",
      );
    },
  );

  /*
   * Comprueba que exista un índice TTL
   * basado en expiresAt.
   *
   * Checks that a TTL index exists
   * based on expiresAt.
   */
  it(
    "defines a TTL index for expired sessions",
    () => {
      const schemaIndexes =
        RefreshSession.schema.indexes();

      const ttlIndex =
        schemaIndexes.find(
          ([fields, options]) =>
            fields.expiresAt === 1 &&
            options.expireAfterSeconds === 0,
        );

      expect(ttlIndex).toBeDefined();
    },
  );

  /*
   * Comprueba que exista el índice compuesto
   * para buscar sesiones activas por usuario.
   *
   * Checks that the compound index exists
   * for finding active sessions by user.
   */
  it(
    "defines the active sessions compound index",
    () => {
      const schemaIndexes =
        RefreshSession.schema.indexes();

      const compoundIndex =
        schemaIndexes.find(
          ([fields]) =>
            fields.userId === 1 &&
            fields.revokedAt === 1 &&
            fields.expiresAt === 1,
        );

      expect(
        compoundIndex,
      ).toBeDefined();
    },
  );
});