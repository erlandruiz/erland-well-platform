import {
  Types,
} from "mongoose";

import {
  AppError,
} from "../errors/AppError.js";

import {
  verifyAccessToken,
} from "../modules/auth/token.service.js";

import {
  USER_ROLE_VALUES,
} from "../modules/users/user.constants.js";

/*
 * Crea el error genérico utilizado cuando
 * la autenticación no puede verificarse.
 *
 * Creates the generic error used when
 * authentication cannot be verified.
 */
function createAuthenticationError() {
  return new AppError({
    message:
      "A valid access token is required.",

    statusCode: 401,

    code:
      "AUTHENTICATION_REQUIRED",
  });
}

/*
 * Extrae el Access Token del encabezado:
 *
 * Authorization: Bearer <token>
 *
 * Extracts the Access Token from the header:
 *
 * Authorization: Bearer <token>
 */
function extractBearerToken(
  authorizationHeader,
) {
  if (
    typeof authorizationHeader !==
      "string" ||
    authorizationHeader.trim().length === 0
  ) {
    return null;
  }

  const headerParts =
    authorizationHeader
      .trim()
      .split(/\s+/);

  if (
    headerParts.length !== 2 ||
    headerParts[0].toLowerCase() !==
      "bearer" ||
    headerParts[1].length === 0
  ) {
    return null;
  }

  return headerParts[1];
}

/*
 * Comprueba que el contenido interno
 * del Access Token tenga la forma esperada.
 *
 * Checks that the Access Token payload
 * has the expected structure.
 */
function isValidAccessPayload(
  payload,
) {
  const hasValidUserId =
    typeof payload.sub === "string" &&
    Types.ObjectId.isValid(
      payload.sub,
    );

  const hasValidRole =
    typeof payload.role === "string" &&
    USER_ROLE_VALUES.includes(
      payload.role,
    );

  const hasValidCompanyId =
    payload.companyId === null ||
    (
      typeof payload.companyId ===
        "string" &&
      Types.ObjectId.isValid(
        payload.companyId,
      )
    );

  return (
    hasValidUserId &&
    hasValidRole &&
    hasValidCompanyId
  );
}

/*
 * Verifica el Access Token y agrega
 * la identidad autenticada a request.auth.
 *
 * Verifies the Access Token and adds
 * the authenticated identity to request.auth.
 */
export function authenticate(
  request,
  response,
  next,
) {
  const accessToken =
    extractBearerToken(
      request.get("authorization"),
    );

  if (!accessToken) {
    return next(
      createAuthenticationError(),
    );
  }

  try {
    /*
     * verifyAccessToken comprueba:
     *
     * - firma;
     * - expiración;
     * - emisor;
     * - audiencia;
     * - algoritmo;
     * - tipo de token.
     *
     * verifyAccessToken checks:
     *
     * - signature;
     * - expiration;
     * - issuer;
     * - audience;
     * - algorithm;
     * - token type.
     */
    const payload =
      verifyAccessToken(
        accessToken,
      );

    if (
      !isValidAccessPayload(
        payload,
      )
    ) {
      return next(
        createAuthenticationError(),
      );
    }

    /*
     * request.auth contiene solamente
     * la identidad incluida en el token.
     *
     * No contiene el documento completo
     * del usuario de MongoDB.
     *
     * request.auth contains only
     * the identity included in the token.
     *
     * It does not contain the complete
     * MongoDB user document.
     */
    request.auth = {
      userId: payload.sub,
      role: payload.role,
      companyId:
        payload.companyId,
    };

    return next();
  } catch {
    /*
     * Utilizamos el mismo error para tokens
     * vencidos, alterados o incorrectos.
     *
     * We use the same error for expired,
     * modified, or incorrect tokens.
     */
    return next(
      createAuthenticationError(),
    );
  }
}