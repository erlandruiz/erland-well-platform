import {
  createHash,
  timingSafeEqual,
} from "node:crypto";

/*
 * Valida que el token sea una cadena
 * de texto no vacía.
 *
 * Validates that the token is a
 * non-empty string.
 */
function validateToken(token) {
  if (
    typeof token !== "string" ||
    token.trim().length === 0
  ) {
    throw new TypeError(
      "Token must be a non-empty string.",
    );
  }

  return token.trim();
}

/*
 * Genera una huella SHA-256 del token.
 *
 * El token original nunca debe guardarse
 * directamente en MongoDB.
 *
 * Generates a SHA-256 digest of the token.
 *
 * The original token must never be stored
 * directly in MongoDB.
 */
export function createTokenDigest(token) {
  const validatedToken =
    validateToken(token);

  return createHash("sha256")
    .update(validatedToken)
    .digest("hex");
}

/*
 * Compara un token recibido con una
 * huella previamente almacenada.
 *
 * Utiliza timingSafeEqual para reducir
 * diferencias de tiempo durante la comparación.
 *
 * Compares a received token with a
 * previously stored digest.
 *
 * It uses timingSafeEqual to reduce timing
 * differences during comparison.
 */
export function verifyTokenDigest(
  token,
  storedDigest,
) {
  if (
    typeof token !== "string" ||
    token.trim().length === 0
  ) {
    return false;
  }

  if (
    typeof storedDigest !== "string" ||
    !/^[a-f0-9]{64}$/i.test(storedDigest)
  ) {
    return false;
  }

  const receivedDigest =
    createTokenDigest(token);

  const receivedBuffer =
    Buffer.from(receivedDigest, "hex");

  const storedBuffer =
    Buffer.from(storedDigest, "hex");

  /*
   * timingSafeEqual exige que ambos buffers
   * tengan exactamente la misma longitud.
   *
   * timingSafeEqual requires both buffers
   * to have exactly the same length.
   */
  if (
    receivedBuffer.length !==
    storedBuffer.length
  ) {
    return false;
  }

  return timingSafeEqual(
    receivedBuffer,
    storedBuffer,
  );
}


// Refresh Token original
//         ↓
// createTokenDigest()
//         ↓
// SHA-256 de 64 caracteres
//         ↓
// MongoDB: tokenDigest