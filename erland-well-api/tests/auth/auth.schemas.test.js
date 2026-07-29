import {
  describe,
  expect,
  it,
} from "vitest";

import {
  loginSchema,
} from "../../src/modules/auth/auth.schemas.js";

/*
 * Busca si una validación contiene
 * un mensaje de error específico.
 *
 * Checks whether a validation contains
 * a specific error message.
 */
function hasValidationMessage(
  validationResult,
  expectedMessage,
) {
  if (validationResult.success) {
    return false;
  }

  return validationResult.error.issues.some(
    (issue) =>
      issue.message === expectedMessage,
  );
}

/*
 * Pruebas unitarias del esquema
 * utilizado durante el inicio de sesión.
 *
 * Unit tests for the schema
 * used during sign-in.
 */
describe("Login schema", () => {
  /*
   * Comprueba que las credenciales válidas
   * superen la validación.
   *
   * Checks that valid credentials
   * pass validation.
   */
  it(
    "accepts valid login credentials",
    () => {
      const validationResult =
        loginSchema.safeParse({
          email: "erland@example.com",

          password:
            "SecurePassword123!",
        });

      expect(
        validationResult.success,
      ).toBe(true);
    },
  );

  /*
   * Comprueba que el correo electrónico
   * sea normalizado.
   *
   * Checks that the email address
   * is normalized.
   */
  it(
    "normalizes the login email",
    () => {
      const validationResult =
        loginSchema.safeParse({
          email:
            "  ERLAND@EXAMPLE.COM  ",

          password:
            "SecurePassword123!",
        });

      expect(
        validationResult.success,
      ).toBe(true);

      expect(
        validationResult.data,
      ).toEqual({
        email:
          "erland@example.com",

        password:
          "SecurePassword123!",
      });
    },
  );

  /*
   * Durante login se acepta una contraseña
   * antigua que no cumpla las reglas actuales,
   * siempre que no esté vacía.
   *
   * During sign-in, an old password that does
   * not meet current rules is accepted,
   * provided it is not empty.
   */
  it(
    "accepts a non-empty historical password",
    () => {
      const validationResult =
        loginSchema.safeParse({
          email:
            "erland@example.com",

          password:
            "old-password",
        });

      expect(
        validationResult.success,
      ).toBe(true);
    },
  );

  /*
   * Comprueba que una contraseña vacía
   * sea rechazada durante el login.
   *
   * Checks that an empty password
   * is rejected during sign-in.
   */
  it(
    "rejects an empty login password",
    () => {
      const validationResult =
        loginSchema.safeParse({
          email:
            "erland@example.com",

          password: "",
        });

      expect(
        validationResult.success,
      ).toBe(false);

      expect(
        hasValidationMessage(
          validationResult,
          "Password is required.",
        ),
      ).toBe(true);
    },
  );

  /*
   * Comprueba que un correo inválido
   * sea rechazado.
   *
   * Checks that an invalid email
   * is rejected.
   */
  it(
    "rejects an invalid login email",
    () => {
      const validationResult =
        loginSchema.safeParse({
          email: "invalid-email",

          password:
            "SecurePassword123!",
        });

      expect(
        validationResult.success,
      ).toBe(false);

      expect(
        hasValidationMessage(
          validationResult,
          "Email must be a valid email address.",
        ),
      ).toBe(true);
    },
  );

  /*
   * Comprueba que el login rechace
   * propiedades no reconocidas.
   *
   * Checks that sign-in rejects
   * unrecognized properties.
   */
  it(
    "rejects unknown login fields",
    () => {
      const validationResult =
        loginSchema.safeParse({
          email:
            "erland@example.com",

          password:
            "SecurePassword123!",

          role: "owner",
        });

      expect(
        validationResult.success,
      ).toBe(false);

      expect(
        validationResult.error.issues.some(
          (issue) =>
            issue.code ===
            "unrecognized_keys",
        ),
      ).toBe(true);
    },
  );
});