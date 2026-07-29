import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createTokenDigest,
  verifyTokenDigest,
} from "../../src/modules/auth/tokenDigest.service.js"

/*
 * Pruebas unitarias del servicio encargado
 * de crear y comparar huellas de tokens.
 *
 * Unit tests for the service responsible
 * for creating and comparing token digests.
 */
describe("Token digest service", () => {
  /*
   * Comprueba que el resultado sea una huella
   * SHA-256 hexadecimal de 64 caracteres.
   *
   * Checks that the result is a 64-character
   * hexadecimal SHA-256 digest.
   */
  it(
    "creates a valid SHA-256 token digest",
    () => {
      const token =
        "example-refresh-token";

      const tokenDigest =
        createTokenDigest(token);

      expect(tokenDigest).toEqual(
        expect.any(String),
      );

      expect(tokenDigest).toHaveLength(64);

      expect(tokenDigest).toMatch(
        /^[a-f0-9]{64}$/,
      );

      expect(tokenDigest).not.toBe(token);
    },
  );

  /*
   * La misma entrada debe producir siempre
   * exactamente la misma huella.
   *
   * The same input must always produce
   * exactly the same digest.
   */
  it(
    "creates the same digest for the same token",
    () => {
      const token =
        "repeated-refresh-token";

      const firstDigest =
        createTokenDigest(token);

      const secondDigest =
        createTokenDigest(token);

      expect(firstDigest).toBe(
        secondDigest,
      );
    },
  );

  /*
   * Tokens diferentes deben producir
   * huellas diferentes.
   *
   * Different tokens must produce
   * different digests.
   */
  it(
    "creates different digests for different tokens",
    () => {
      const firstDigest =
        createTokenDigest(
          "first-refresh-token",
        );

      const secondDigest =
        createTokenDigest(
          "second-refresh-token",
        );

      expect(firstDigest).not.toBe(
        secondDigest,
      );
    },
  );

  /*
   * Comprueba que un token correcto coincida
   * con la huella almacenada.
   *
   * Checks that a correct token matches
   * the stored digest.
   */
  it(
    "verifies a matching token digest",
    () => {
      const token =
        "valid-refresh-token";

      const storedDigest =
        createTokenDigest(token);

      const isValid =
        verifyTokenDigest(
          token,
          storedDigest,
        );

      expect(isValid).toBe(true);
    },
  );

  /*
   * Comprueba que un token incorrecto
   * no coincida con la huella almacenada.
   *
   * Checks that an incorrect token
   * does not match the stored digest.
   */
  it(
    "rejects a token that does not match the digest",
    () => {
      const storedDigest =
        createTokenDigest(
          "correct-refresh-token",
        );

      const isValid =
        verifyTokenDigest(
          "incorrect-refresh-token",
          storedDigest,
        );

      expect(isValid).toBe(false);
    },
  );

  /*
   * Comprueba que createTokenDigest rechace
   * tokens vacíos o tipos inválidos.
   *
   * Checks that createTokenDigest rejects
   * empty tokens or invalid types.
   */
  it(
    "rejects invalid tokens when creating a digest",
    () => {
      expect(() =>
        createTokenDigest(""),
      ).toThrow(
        "Token must be a non-empty string.",
      );

      expect(() =>
        createTokenDigest("   "),
      ).toThrow(TypeError);

      expect(() =>
        createTokenDigest(null),
      ).toThrow(TypeError);
    },
  );

  /*
   * Comprueba que la verificación devuelva false
   * cuando recibe datos inválidos.
   *
   * Checks that verification returns false
   * when it receives invalid data.
   */
  it(
    "returns false for invalid verification values",
    () => {
      expect(
        verifyTokenDigest(
          "",
          "a".repeat(64),
        ),
      ).toBe(false);

      expect(
        verifyTokenDigest(
          "refresh-token",
          "",
        ),
      ).toBe(false);

      expect(
        verifyTokenDigest(
          "refresh-token",
          "invalid-digest",
        ),
      ).toBe(false);

      expect(
        verifyTokenDigest(
          null,
          null,
        ),
      ).toBe(false);
    },
  );

  /*
   * Comprueba que los espacios externos
   * sean eliminados antes de crear la huella.
   *
   * Checks that surrounding whitespace
   * is removed before creating the digest.
   */
  it(
    "normalizes surrounding token whitespace",
    () => {
      const normalizedDigest =
        createTokenDigest(
          "refresh-token",
        );

      const spacedDigest =
        createTokenDigest(
          "  refresh-token  ",
        );

      expect(spacedDigest).toBe(
        normalizedDigest,
      );
    },
  );
});