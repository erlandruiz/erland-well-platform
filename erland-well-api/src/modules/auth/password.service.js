import bcrypt from "bcryptjs";

import { env } from "../../config/env.js";

/*
 * Genera un hash seguro a partir de una
 * contraseña recibida en texto plano.
 *
 * Generates a secure hash from a password
 * received as plain text.
 */
export async function hashPassword(
  plainPassword,
) {
  /*
   * Esta función debe recibir únicamente
   * contraseñas no vacías.
   *
   * This function must receive only
   * non-empty passwords.
   */
  if (
    typeof plainPassword !== "string" ||
    plainPassword.length === 0
  ) {
    throw new TypeError(
      "Password must be a non-empty string.",
    );
  }

  /*
   * bcrypt utiliza las rondas configuradas
   * y validadas desde las variables de entorno.
   *
   * bcrypt uses the rounds configured
   * and validated through environment variables.
   */
  return bcrypt.hash(
    plainPassword,
    env.bcryptSaltRounds,
  );
}

/*
 * Compara una contraseña en texto plano
 * con un hash almacenado.
 *
 * Compares a plain-text password
 * with a stored hash.
 */
export async function verifyPassword(
  plainPassword,
  passwordHash,
) {
  if (
    typeof plainPassword !== "string" ||
    plainPassword.length === 0
  ) {
    return false;
  }

  if (
    typeof passwordHash !== "string" ||
    passwordHash.length === 0
  ) {
    return false;
  }

  /*
   * bcrypt realiza una comparación segura
   * sin revelar la contraseña original.
   *
   * bcrypt performs a secure comparison
   * without exposing the original password.
   */
  return bcrypt.compare(
    plainPassword,
    passwordHash,
  );
}