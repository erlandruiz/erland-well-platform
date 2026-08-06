import {
  Types,
} from "mongoose";

import RefreshSession from "./refreshSession.model.js";

import {
  createTokenDigest,
} from "./tokenDigest.service.js";

/*
 * Valida un identificador ObjectId
 * recibido por el servicio.
 *
 * Validates an ObjectId identifier
 * received by the service.
 */

function validateObjectId(
  identifier,
  identifierName,
) {
  const normalizedIdentifier =
    typeof identifier === "string"
      ? identifier.trim()
      : identifier;

  if (
    !Types.ObjectId.isValid(
      normalizedIdentifier,
    )
  ) {
    throw new TypeError(
      `${identifierName} must be a valid ObjectId.`,
    );
  }

  return normalizedIdentifier;
}

/*
 * Valida que la fecha de expiración
 * sea una fecha válida y futura.
 *
 * Validates that the expiration date
 * is a valid future date.
 */
function validateExpirationDate(
  expiresAt,
) {
  if (
    !(expiresAt instanceof Date) ||
    Number.isNaN(expiresAt.getTime())
  ) {
    throw new TypeError(
      "expiresAt must be a valid Date.",
    );
  }

  if (
    expiresAt.getTime() <= Date.now()
  ) {
    throw new RangeError(
      "expiresAt must be a future date.",
    );
  }

  return expiresAt;
}

/*
 * Crea una sesión persistente
 * para un Refresh Token.
 *
 * El token original no se almacena.
 * Solamente se guarda su huella SHA-256.
 *
 * Creates a persistent session
 * for a Refresh Token.
 *
 * The original token is not stored.
 * Only its SHA-256 digest is stored.
 */
export async function createRefreshSession({
  sessionId,
  userId,
  refreshToken,
  expiresAt,
  userAgent = null,
  ipAddress = null,
}) {
  const validatedSessionId =
    validateObjectId(
      sessionId,
      "sessionId",
    );

  const validatedUserId =
    validateObjectId(
      userId,
      "userId",
    );

  const validatedExpiresAt =
    validateExpirationDate(
      expiresAt,
    );

  /*
   * createTokenDigest también valida
   * que el Refresh Token no esté vacío.
   *
   * createTokenDigest also validates
   * that the Refresh Token is not empty.
   */
  const tokenDigest =
    createTokenDigest(
      refreshToken,
    );

  return RefreshSession.create({
    _id: validatedSessionId,
    userId: validatedUserId,
    tokenDigest,
    expiresAt: validatedExpiresAt,
    userAgent,
    ipAddress,
  });
}

/*
 * Busca una sesión activa por usuario
 * e identificador de sesión.
 *
 * Una sesión activa:
 * - no está revocada;
 * - todavía no ha expirado.
 *
 * Finds an active session by user
 * and session identifier.
 *
 * An active session:
 * - has not been revoked;
 * - has not yet expired.
 */
export async function findActiveRefreshSession({
  sessionId,
  userId,
}) {
  const validatedSessionId =
    validateObjectId(
      sessionId,
      "sessionId",
    );

  const validatedUserId =
    validateObjectId(
      userId,
      "userId",
    );

  /*
   * tokenDigest utiliza select: false
   * en el modelo.
   *
   * Se solicita explícitamente porque será
   * necesario comparar el token recibido.
   *
   * tokenDigest uses select: false
   * in the model.
   *
   * It is explicitly requested because it
   * will be needed to compare the received token.
   */
  return RefreshSession.findOne({
    _id: validatedSessionId,
    userId: validatedUserId,
    revokedAt: null,

    expiresAt: {
      $gt: new Date(),
    },
  })
    .select("+tokenDigest")
    .exec();
}

/*
 * Revoca una sesión activa.
 *
 * replacedBySessionId será utilizado
 * durante la rotación de Refresh Tokens.
 *
 * Revokes an active session.
 *
 * replacedBySessionId will be used
 * during Refresh Token rotation.
 */
export async function revokeRefreshSession({
  sessionId,
  replacedBySessionId = null,
}) {
  const validatedSessionId =
    validateObjectId(
      sessionId,
      "sessionId",
    );

  const validatedReplacementId =
    replacedBySessionId === null
      ? null
      : validateObjectId(
          replacedBySessionId,
          "replacedBySessionId",
        );

  return RefreshSession.findOneAndUpdate(
    {
      _id: validatedSessionId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),

        replacedBySessionId:
          validatedReplacementId,
      },
    },
    {
      returnDocument: "after",
    },
  ).exec();
}