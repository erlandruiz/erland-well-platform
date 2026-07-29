import { z } from "zod";

/*
 * Esquema reutilizable para validar
 * y normalizar correos electrónicos.
 *
 * Reusable schema used to validate
 * and normalize email addresses.
 */
const emailSchema = z
  .string({
    error:
      "Email must be a string.",
  })
  .trim()
  .toLowerCase()
  .max(
    254,
    "Email must contain at most 254 characters.",
  )
  .email(
    "Email must be a valid email address.",
  );

/*
 * Valida las credenciales utilizadas
 * para iniciar sesión.
 *
 * Validates the credentials used
 * to sign in.
 *
 * Durante el inicio de sesión no comprobamos
 * nuevamente la complejidad de la contraseña.
 * Solamente exigimos una cadena no vacía.
 *
 * During sign-in, we do not check the password
 * complexity again. We only require a
 * non-empty string.
 */
export const loginSchema = z
  .object({
    email: emailSchema,

    password: z
      .string({
        error:
          "Password must be a string.",
      })
      .min(
        1,
        "Password is required.",
      ),
  })
  .strict();