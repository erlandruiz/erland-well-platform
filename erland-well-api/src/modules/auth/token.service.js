import jwt from "jsonwebtoken";

import { env } from "../../config/env.js";

/*
 * Tipos de tokens utilizados por
 * el sistema de autenticación.
 *
 * Token types used by
 * the authentication system.
 */
export const TOKEN_TYPES =
  Object.freeze({
    ACCESS: "access",
    REFRESH: "refresh",
  });

/*
 * Algoritmo permitido para firmar
 * y verificar nuestros tokens.
 *
 * Algorithm allowed for signing
 * and verifying our tokens.
 */
const JWT_ALGORITHM = "HS256";

/*
 * Comprueba que un identificador sea
 * una cadena de texto no vacía.
 *
 * Checks that an identifier is
 * a non-empty string.
 */
function validateIdentifier(
  identifier,
  identifierName,
) {
  if (
    typeof identifier !== "string" ||
    identifier.trim().length === 0
  ) {
    throw new TypeError(
      `${identifierName} must be a non-empty string.`,
    );
  }

  return identifier.trim();
}

/*
 * Comprueba que el token recibido sea
 * una cadena de texto válida.
 *
 * Checks that the received token is
 * a valid string.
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
 * Genera un Access Token de corta duración.
 *
 * Contiene la identidad y los permisos básicos
 * necesarios para acceder a rutas protegidas.
 *
 * Generates a short-lived Access Token.
 *
 * It contains the identity and basic permissions
 * required to access protected routes.
 */
export function createAccessToken({
  userId,
  role,
  companyId = null,
}) {
  const validatedUserId =
    validateIdentifier(
      userId,
      "userId",
    );

  const validatedRole =
    validateIdentifier(
      role,
      "role",
    );

  return jwt.sign(
    {
      tokenType:
        TOKEN_TYPES.ACCESS,

      role:
        validatedRole,

      companyId:
        companyId
          ? String(companyId)
          : null,
    },
    env.jwtAccessSecret,
    {
      algorithm:
        JWT_ALGORITHM,

      subject:
        validatedUserId,

      issuer:
        env.jwtIssuer,

      audience:
        env.jwtAudience,

      expiresIn:
        env.jwtAccessExpiresIn,
    },
  );
}

/*
 * Genera un Refresh Token de mayor duración.
 *
 * El sessionId permitirá identificar y revocar
 * una sesión específica más adelante.
 *
 * Generates a longer-lived Refresh Token.
 *
 * The sessionId will allow identifying and revoking
 * a specific session later.
 */
export function createRefreshToken({
  userId,
  sessionId,
}) {
  const validatedUserId =
    validateIdentifier(
      userId,
      "userId",
    );

  const validatedSessionId =
    validateIdentifier(
      sessionId,
      "sessionId",
    );

  return jwt.sign(
    {
      tokenType:
        TOKEN_TYPES.REFRESH,
    },
    env.jwtRefreshSecret,
    {
      algorithm:
        JWT_ALGORITHM,

      subject:
        validatedUserId,

      jwtid:
        validatedSessionId,

      issuer:
        env.jwtIssuer,

      audience:
        env.jwtAudience,

      expiresIn:
        env.jwtRefreshExpiresIn,
    },
  );
}

/*
 * Verifica la firma, duración e identidad
 * de un Access Token.
 *
 * Verifies the signature, lifetime, and identity
 * of an Access Token.
 */
export function verifyAccessToken(token) {
  const validatedToken =
    validateToken(token);

  const payload = jwt.verify(
    validatedToken,
    env.jwtAccessSecret,
    {
      algorithms: [
        JWT_ALGORITHM,
      ],

      issuer:
        env.jwtIssuer,

      audience:
        env.jwtAudience,
    },
  );

  /*
   * Evita utilizar accidentalmente un
   * Refresh Token como Access Token.
   *
   * Prevents accidentally using a
   * Refresh Token as an Access Token.
   */
  if (
    payload.tokenType !==
    TOKEN_TYPES.ACCESS
  ) {
    throw new Error(
      "Invalid access token type.",
    );
  }

  return payload;
}

/*
 * Verifica la firma, duración e identidad
 * de un Refresh Token.
 *
 * Verifies the signature, lifetime, and identity
 * of a Refresh Token.
 */
export function verifyRefreshToken(token) {
  const validatedToken =
    validateToken(token);

  const payload = jwt.verify(
    validatedToken,
    env.jwtRefreshSecret,
    {
      algorithms: [
        JWT_ALGORITHM,
      ],

      issuer:
        env.jwtIssuer,

      audience:
        env.jwtAudience,
    },
  );

  /*
   * Evita utilizar accidentalmente un
   * Access Token como Refresh Token.
   *
   * Prevents accidentally using an
   * Access Token as a Refresh Token.
   */
  if (
    payload.tokenType !==
    TOKEN_TYPES.REFRESH
  ) {
    throw new Error(
      "Invalid refresh token type.",
    );
  }

  return payload;
}

// Access Token
// ├── identifica al usuario mediante sub
// ├── contiene role y companyId
// └── dura 15 minutos

// Refresh Token
// ├── identifica al usuario mediante sub
// ├── identifica la sesión mediante jti
// └── dura 7 días