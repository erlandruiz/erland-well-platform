import {
  describe,
  expect,
  it,
} from "vitest";

import {
  hashPassword,
  verifyPassword,
} from "../../src/modules/auth/password.service.js";

/*
 * Pruebas unitarias del servicio
 * encargado de proteger contraseñas.
 *
 * Unit tests for the service
 * responsible for protecting passwords.
 */
describe("Password service", () => {
  /*
   * Comprueba que la contraseña original
   * sea convertida en un hash diferente.
   *
   * Checks that the original password
   * is converted into a different hash.
   */
  it(
    "creates a secure password hash",
    async () => {
      const plainPassword =
        "SecurePassword123!";

      const passwordHash =
        await hashPassword(
          plainPassword,
        );

      expect(passwordHash).toEqual(
        expect.any(String),
      );

      expect(passwordHash).not.toBe(
        plainPassword,
      );

      /*
       * Los hashes bcrypt normalmente
       * comienzan con $2.
       *
       * bcrypt hashes normally
       * begin with $2.
       */
      expect(
        passwordHash.startsWith("$2"),
      ).toBe(true);
    },
  );

  /*
   * Comprueba que una contraseña correcta
   * coincida con el hash almacenado.
   *
   * Checks that a correct password
   * matches the stored hash.
   */
  it(
    "verifies a correct password",
    async () => {
      const plainPassword =
        "SecurePassword123!";

      const passwordHash =
        await hashPassword(
          plainPassword,
        );

      const isPasswordValid =
        await verifyPassword(
          plainPassword,
          passwordHash,
        );

      expect(
        isPasswordValid,
      ).toBe(true);
    },
  );

  /*
   * Comprueba que una contraseña incorrecta
   * no coincida con el hash almacenado.
   *
   * Checks that an incorrect password
   * does not match the stored hash.
   */
  it(
    "rejects an incorrect password",
    async () => {
      const passwordHash =
        await hashPassword(
          "CorrectPassword123!",
        );

      const isPasswordValid =
        await verifyPassword(
          "IncorrectPassword123!",
          passwordHash,
        );

      expect(
        isPasswordValid,
      ).toBe(false);
    },
  );

  /*
   * Comprueba que dos hashes de la misma
   * contraseña sean diferentes.
   *
   * bcrypt genera una sal aleatoria para
   * cada hash.
   *
   * Checks that two hashes of the same
   * password are different.
   *
   * bcrypt generates a random salt for
   * each hash.
   */
  it(
    "creates different hashes for the same password",
    async () => {
      const plainPassword =
        "RepeatedPassword123!";

      const firstHash =
        await hashPassword(
          plainPassword,
        );

      const secondHash =
        await hashPassword(
          plainPassword,
        );

      expect(firstHash).not.toBe(
        secondHash,
      );

      await expect(
        verifyPassword(
          plainPassword,
          firstHash,
        ),
      ).resolves.toBe(true);

      await expect(
        verifyPassword(
          plainPassword,
          secondHash,
        ),
      ).resolves.toBe(true);
    },
  );

  /*
   * Comprueba que hashPassword rechace
   * valores vacíos o inválidos.
   *
   * Checks that hashPassword rejects
   * empty or invalid values.
   */
  it(
    "rejects an empty password when creating a hash",
    async () => {
      await expect(
        hashPassword(""),
      ).rejects.toThrow(
        "Password must be a non-empty string.",
      );

      await expect(
        hashPassword(null),
      ).rejects.toThrow(TypeError);
    },
  );

  /*
   * Comprueba que verifyPassword devuelva false
   * cuando recibe datos inválidos.
   *
   * Checks that verifyPassword returns false
   * when it receives invalid data.
   */
  it(
    "returns false for invalid verification values",
    async () => {
      await expect(
        verifyPassword(
          "",
          "stored-hash",
        ),
      ).resolves.toBe(false);

      await expect(
        verifyPassword(
          "Password123!",
          "",
        ),
      ).resolves.toBe(false);

      await expect(
        verifyPassword(
          null,
          null,
        ),
      ).resolves.toBe(false);
    },
  );
});