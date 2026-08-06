import {
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/*
 * Cada token contiene 32 bytes aleatorios,
 * equivalentes a 256 bits de entropía.
 *
 * Each token contains 32 random bytes,
 * equivalent to 256 bits of entropy.
 */
const INVITATION_TOKEN_BYTES = 32;


/*
 * Un digest SHA-256 representado en hexadecimal
 * siempre contiene 64 caracteres.
 *
 * A SHA-256 digest represented in hexadecimal
 * always contains 64 characters.
 */
const SHA256_HEX_LENGTH = 64;

/*
 * Expresión utilizada para validar
 * un digest hexadecimal SHA-256.
 *
 * Expression used to validate
 * a hexadecimal SHA-256 digest.
 */
const SHA256_HEX_PATTERN =
  /^[a-f0-9]{64}$/;

/*
 * Genera un token criptográficamente seguro
 * y compatible con enlaces URL.
 *
 * Generates a cryptographically secure token
 * that is compatible with URL links.
 */
export function createInvitationToken() {
  return randomBytes(
    INVITATION_TOKEN_BYTES,
  ).toString("base64url");
}

/*
 * Crea el digest SHA-256 que será
 * almacenado en MongoDB.
 *
 * Creates the SHA-256 digest that will
 * be stored in MongoDB.
 */
export function createInvitationTokenDigest(
  token,
) {
  if (
    typeof token !== "string" ||
    token.length === 0
  ) {
    throw new TypeError(
      "Invitation token must be a non-empty string.",
    );
  }

  return createHash("sha256")
    .update(token, "utf8")
    .digest("hex");
}

/*
 * Genera el token original y el digest
 * que se almacenará en la base de datos.
 *
 * Generates the original token and the digest
 * that will be stored in the database.
 */
export function createInvitationTokenPair() {
  const token =
    createInvitationToken();

  const tokenDigest =
    createInvitationTokenDigest(
      token,
    );

  return {
    token,
    tokenDigest,
  };
}

/*
 * Compara un token recibido con el digest
 * almacenado utilizando timingSafeEqual.
 *
 * Compares a received token with the stored
 * digest using timingSafeEqual.
 */
export function verifyInvitationTokenDigest({
  token,
  tokenDigest,
}) {
  if (
    typeof token !== "string" ||
    token.length === 0
  ) {
    return false;
  }

  if (
    typeof tokenDigest !== "string"
  ) {
    return false;
  }

  const normalizedDigest =
    tokenDigest.toLowerCase();

  if (
    normalizedDigest.length !==
      SHA256_HEX_LENGTH ||
    !SHA256_HEX_PATTERN.test(
      normalizedDigest,
    )
  ) {
    return false;
  }

  const candidateDigest =
    createInvitationTokenDigest(
      token,
    );

  return timingSafeEqual(
    Buffer.from(
      candidateDigest,
      "hex",
    ),

    Buffer.from(
      normalizedDigest,
      "hex",
    ),
  );
}

// Este servicio permite generar:

// const {
//   token,
//   tokenDigest,
// } = createInvitationTokenPair();

// El uso será:

// token
// → se enviará a la persona invitada
// → no se guardará en MongoDB

// tokenDigest
// → se guardará en MongoDB
// → no permite recuperar el token original