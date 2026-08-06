import { Types } from "mongoose";

import { AppError } from "../../errors/AppError.js";

import User from "../users/user.model.js";

import {
  createRefreshSession,
  findActiveRefreshSession,
  revokeRefreshSession,
} from "./refreshSession.service.js";

import {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
} from "./token.service.js";

import { verifyTokenDigest } from "./tokenDigest.service.js";

/*
 * Valida un identificador ObjectId.
 *
 * Validates an ObjectId identifier.
 */
function validateObjectId(identifier, identifierName) {
  const normalizedIdentifier =
    typeof identifier === "string" ? identifier.trim() : identifier;

  if (!Types.ObjectId.isValid(normalizedIdentifier)) {
    throw new TypeError(`${identifierName} must be a valid ObjectId.`);
  }

  return normalizedIdentifier.toString();
}

/*
 * Valida que el rol sea una cadena
 * de texto no vacía.
 *
 * Validates that the role is
 * a non-empty string.
 */
function validateRole(role) {
  if (typeof role !== "string" || role.trim().length === 0) {
    throw new TypeError("role must be a non-empty string.");
  }

  return role.trim();
}

/*
 * Crea el error genérico utilizado cuando
 * un Refresh Token no puede aceptarse.
 *
 * Creates the generic error used when
 * a Refresh Token cannot be accepted.
 */
function createInvalidRefreshTokenError() {
  return new AppError({
    message: "The refresh token is invalid or expired.",

    statusCode: 401,

    code: "INVALID_REFRESH_TOKEN",
  });
}

/*
 * Crea los tokens y la sesión persistente
 * de un usuario autenticado.
 *
 * Creates the tokens and persistent session
 * for an authenticated user.
 */
export async function createAuthenticationSession({
  userId,
  role,
  companyId = null,
  userAgent = null,
  ipAddress = null,
}) {
  const validatedUserId = validateObjectId(userId, "userId");

  const validatedRole = validateRole(role);

  const validatedCompanyId =
    companyId === null ? null : validateObjectId(companyId, "companyId");

  /*
   * Cada inicio de sesión utiliza un nuevo
   * identificador de sesión.
   *
   * Each sign-in uses a new
   * session identifier.
   */
  const sessionId = new Types.ObjectId().toString();

  /*
   * El Access Token será enviado en
   * la respuesta HTTP.
   *
   * The Access Token will be sent
   * in the HTTP response.
   */
  const accessToken = createAccessToken({
    userId: validatedUserId,

    role: validatedRole,

    companyId: validatedCompanyId,
  });

  /*
   * El Refresh Token será almacenado
   * en una cookie httpOnly.
   *
   * The Refresh Token will be stored
   * in an httpOnly cookie.
   */
  const refreshToken = createRefreshToken({
    userId: validatedUserId,

    sessionId,
  });

  /*
   * Verificamos el token recién creado para
   * obtener su fecha exacta de expiración.
   *
   * We verify the newly created token to obtain
   * its exact expiration date.
   */
  const refreshPayload = verifyRefreshToken(refreshToken);

  if (typeof refreshPayload.exp !== "number") {
    throw new Error("Refresh token expiration is missing.");
  }

  const expiresAt = new Date(refreshPayload.exp * 1000);

  /*
   * MongoDB recibe únicamente la huella
   * del Refresh Token.
   *
   * createRefreshSession se encarga
   * de generar tokenDigest.
   *
   * MongoDB receives only the digest
   * of the Refresh Token.
   *
   * createRefreshSession is responsible
   * for generating tokenDigest.
   */
  await createRefreshSession({
    sessionId,
    userId: validatedUserId,

    refreshToken,
    expiresAt,
    userAgent,
    ipAddress,
  });

  /*
   * sessionId se utilizará internamente
   * durante la rotación del Refresh Token.
   *
   * No será enviado al frontend.
   *
   * sessionId will be used internally
   * during Refresh Token rotation.
   *
   * It will not be sent to the frontend.
   */
  return {
    accessToken,
    refreshToken,
    sessionId,
  };
}

/*
 * Verifica un Refresh Token y reemplaza
 * su sesión por una sesión nueva.
 *
 * Verifies a Refresh Token and replaces
 * its session with a new session.
 */
export async function refreshAuthenticationSession({
  refreshToken,
  userAgent = null,
  ipAddress = null,
}) {
  let refreshPayload;

  /*
   * Comprueba la firma, expiración, emisor,
   * audiencia y tipo del Refresh Token.
   *
   * Checks the Refresh Token signature,
   * expiration, issuer, audience, and type.
   */
  try {
    refreshPayload = verifyRefreshToken(refreshToken);
  } catch {
    throw createInvalidRefreshTokenError();
  }

  const userId = refreshPayload.sub;

  const sessionId = refreshPayload.jti;

  /*
   * sub representa al usuario y
   * jti representa a la sesión.
   *
   * sub represents the user and
   * jti represents the session.
   */
  if (typeof userId !== "string" || typeof sessionId !== "string") {
    throw createInvalidRefreshTokenError();
  }

  /*
   * Comprueba que sub y jti contengan
   * identificadores válidos de MongoDB.
   *
   * Checks that sub and jti contain
   * valid MongoDB identifiers.
   */
  if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(sessionId)) {
    throw createInvalidRefreshTokenError();
  }

  /*
   * Busca una sesión que todavía esté
   * activa y no haya expirado.
   *
   * Finds a session that is still
   * active and has not expired.
   */
  const currentSession = await findActiveRefreshSession({
    sessionId,
    userId,
  });

  if (!currentSession) {
    throw createInvalidRefreshTokenError();
  }

  /*
   * Compara el token recibido con la huella
   * almacenada en MongoDB.
   *
   * Compares the received token with the digest
   * stored in MongoDB.
   */
  const tokenMatches = verifyTokenDigest(
    refreshToken,
    currentSession.tokenDigest,
  );

  if (!tokenMatches) {
    throw createInvalidRefreshTokenError();
  }

  /*
   * Confirma que el usuario continúe activo.
   *
   * Confirms that the user remains active.
   */
  const user = await User.findOne({
    _id: userId,
    isActive: true,
    isDeleted: false,
  })
    .select("_id role companyId")
    .exec();

  if (!user) {
    /*
     * Una cuenta desactivada no debe conservar
     * sesiones utilizables.
     *
     * A disabled account must not retain
     * usable sessions.
     */
    await revokeRefreshSession({
      sessionId,
    });

    throw createInvalidRefreshTokenError();
  }

  /*
   * Crea Access Token, Refresh Token
   * y una nueva sesión persistente.
   *
   * Creates an Access Token, Refresh Token,
   * and a new persistent session.
   */
  const newSession = await createAuthenticationSession({
    userId: user._id.toString(),

    role: user.role,

    companyId: user.companyId ? user.companyId.toString() : null,

    userAgent,
    ipAddress,
  });

  /*
   * Revoca la sesión anterior y registra
   * cuál sesión la reemplazó.
   *
   * Revokes the previous session and records
   * which session replaced it.
   */
  const revokedSession = await revokeRefreshSession({
    sessionId,

    replacedBySessionId: newSession.sessionId,
  });

  /*
   * Si otra solicitud utilizó la sesión primero,
   * la nueva sesión recién creada también
   * debe revocarse.
   *
   * If another request used the session first,
   * the newly created session must also
   * be revoked.
   */
  if (!revokedSession) {
    await revokeRefreshSession({
      sessionId: newSession.sessionId,
    });

    throw createInvalidRefreshTokenError();
  }

  return {
    accessToken: newSession.accessToken,

    refreshToken: newSession.refreshToken,

    sessionId: newSession.sessionId,
  };
}

/*
 * Revoca la sesión asociada a un Refresh Token.
 *
 * Devuelve false cuando el token está ausente,
 * es inválido o la sesión ya estaba revocada.
 *
 * Revokes the session associated with
 * a Refresh Token.
 *
 * Returns false when the token is missing,
 * invalid, or the session was already revoked.
 */
export async function revokeAuthenticationSession({
  refreshToken,
}) {
  /*
   * El cierre de sesión debeAuthenticationSession({
  refreshToken,
}) {
  /*
   * El cierre de sesión debe ser idempotente.
   *
   * Aunque la cookie esté ausente, el cliente
   * podrá completar el proceso de logout.
   *
   * Sign-out must be idempotent.
   *
   * Even when the cookie is missing, the client
   * can complete the logout process.
   */
  if (
    typeof refreshToken !== "string" ||
    refreshToken.trim().length === 0
  ) {
    return false;
  }

  let refreshPayload;

  /*
   * Comprueba firma, expiración, emisor,
   * audiencia y tipo del token.
   *
   * Checks the token signature, expiration,
   * issuer, audience, and type.
   */
  try {
    refreshPayload =
      verifyRefreshToken(
        refreshToken.trim(),
      );
  } catch {
    return false;
  }

  const userId =
    refreshPayload.sub;

  const sessionId =
    refreshPayload.jti;

  /*
   * Verifica que los identificadores incluidos
   * en el token sean ObjectId válidos.
   *
   * Verifies that the identifiers included
   * in the token are valid ObjectIds.
   */
  if (
    typeof userId !== "string" ||
    typeof sessionId !== "string" ||
    !Types.ObjectId.isValid(userId) ||
    !Types.ObjectId.isValid(sessionId)
  ) {
    return false;
  }

  /*
   * Solamente las sesiones que aún no fueron
   * revocadas serán modificadas.
   *
   * Only sessions that have not already
   * been revoked will be modified.
   */
  const revokedSession =
    await revokeRefreshSession({
      sessionId,
    });

  return revokedSession !== null;
}
