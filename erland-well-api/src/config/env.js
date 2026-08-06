import "dotenv/config";

/*
 * Entornos permitidos para ejecutar la API.
 * Allowed environments for running the API.
 */
const ALLOWED_NODE_ENVIRONMENTS = [
  "development",
  "test",
  "production",
];

/*
 * Protocolos permitidos para el origen
 * autorizado del frontend.
 *
 * Allowed protocols for the authorized
 * frontend origin.
 */
const ALLOWED_CLIENT_PROTOCOLS = [
  "http:",
  "https:",
];

/*
 * Formato permitido para la duración
 * de los tokens JWT.
 *
 * Allowed format for JWT token durations.
 *
 * Ejemplos válidos / Valid examples:
 * 30s, 15m, 2h, 7d, 2w
 */
const JWT_DURATION_PATTERN =
  /^\d+(ms|s|m|h|d|w|y)$/;

/*
 * Formato permitido para el nombre
 * de la cookie del Refresh Token.
 *
 * Allowed format for the Refresh Token
 * cookie name.
 */
const COOKIE_NAME_PATTERN =
  /^[A-Za-z0-9_-]+$/;

/*
 * Longitud mínima requerida para
 * los secretos utilizados por JWT.
 *
 * Minimum required length for
 * secrets used by JWT.
 */
const MINIMUM_JWT_SECRET_LENGTH = 64;

/*
 * Obtiene una variable de entorno obligatoria.
 *
 * Si la variable no existe o está vacía,
 * detiene la inicialización mediante un error.
 *
 * Gets a required environment variable.
 *
 * If the variable is missing or empty,
 * it stops initialization by throwing an error.
 */
function getRequiredEnvironmentVariable(
  variableName,
) {
  const variableValue =
    process.env[variableName]?.trim();

  if (!variableValue) {
    throw new Error(
      `Missing required environment variable: ${variableName}.`,
    );
  }

  return variableValue;
}

/*
 * Convierte y valida el puerto de la API.
 * Converts and validates the API port.
 */
function getPort() {
  const portValue =
    process.env.PORT?.trim() ?? "3000";

  const port = Number(portValue);

  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error(
      "PORT must be an integer between 1 and 65535.",
    );
  }

  return port;
}

/*
 * Valida el entorno de ejecución.
 * Validates the runtime environment.
 */
function getNodeEnvironment() {
  const nodeEnvironment =
    process.env.NODE_ENV?.trim() ??
    "development";

  if (
    !ALLOWED_NODE_ENVIRONMENTS.includes(
      nodeEnvironment,
    )
  ) {
    throw new Error(
      `Unsupported NODE_ENV: ${nodeEnvironment}.`,
    );
  }

  return nodeEnvironment;
}

/*
 * Obtiene y valida el origen autorizado
 * del frontend.
 *
 * Gets and validates the authorized
 * frontend origin.
 */
function getClientOrigin() {
  const clientOriginValue =
    getRequiredEnvironmentVariable(
      "CLIENT_ORIGIN",
    );

  let clientUrl;

  try {
    clientUrl = new URL(
      clientOriginValue,
    );
  } catch {
    throw new Error(
      "CLIENT_ORIGIN must be a valid URL.",
    );
  }

  /*
   * CORS solamente aceptará orígenes que
   * utilicen HTTP o HTTPS.
   *
   * CORS will only accept origins that
   * use HTTP or HTTPS.
   */
  if (
    !ALLOWED_CLIENT_PROTOCOLS.includes(
      clientUrl.protocol,
    )
  ) {
    throw new Error(
      "CLIENT_ORIGIN must use HTTP or HTTPS.",
    );
  }

  /*
   * Un origen contiene únicamente:
   * protocolo, dominio y puerto.
   *
   * An origin contains only:
   * protocol, domain, and port.
   */
  if (
    clientUrl.pathname !== "/" ||
    clientUrl.search ||
    clientUrl.hash
  ) {
    throw new Error(
      "CLIENT_ORIGIN must not contain a path, query, or fragment.",
    );
  }

  /*
   * Devuelve la URL normalizada
   * sin una barra final.
   *
   * Returns the normalized URL
   * without a trailing slash.
   */
  return clientUrl.origin;
}

/*
 * Obtiene y valida las rondas utilizadas
 * por bcrypt para crear contraseñas seguras.
 *
 * Gets and validates the rounds used
 * by bcrypt to create secure passwords.
 */
function getBcryptSaltRounds() {
  const roundsValue =
    process.env.BCRYPT_SALT_ROUNDS
      ?.trim() ?? "12";

  const rounds = Number(
    roundsValue,
  );

  /*
   * Usaremos un rango razonable para evitar
   * hashes demasiado débiles o excesivamente lentos.
   *
   * We use a reasonable range to prevent
   * hashes that are too weak or excessively slow.
   */
  if (
    !Number.isInteger(rounds) ||
    rounds < 10 ||
    rounds > 15
  ) {
    throw new Error(
      "BCRYPT_SALT_ROUNDS must be an integer between 10 and 15.",
    );
  }

  return rounds;
}

/*
 * Obtiene y valida un secreto JWT.
 * Gets and validates a JWT secret.
 */
function getJwtSecret(variableName) {
  const secret =
    getRequiredEnvironmentVariable(
      variableName,
    );

  if (
    secret.length <
    MINIMUM_JWT_SECRET_LENGTH
  ) {
    throw new Error(
      `${variableName} must contain at least ${MINIMUM_JWT_SECRET_LENGTH} characters.`,
    );
  }

  return secret;
}

/*
 * Obtiene y valida la duración
 * configurada para un token JWT.
 *
 * Gets and validates the lifetime
 * configured for a JWT token.
 */
function getJwtDuration(
  variableName,
) {
  const duration =
    getRequiredEnvironmentVariable(
      variableName,
    );

  if (
    !JWT_DURATION_PATTERN.test(
      duration,
    )
  ) {
    throw new Error(
      `${variableName} must use a format such as 15m, 2h, or 7d.`,
    );
  }

  return duration;
}

/*
 * Obtiene y valida el nombre utilizado
 * para la cookie del Refresh Token.
 *
 * Gets and validates the name used
 * for the Refresh Token cookie.
 */
function getRefreshTokenCookieName() {
  const cookieName =
    getRequiredEnvironmentVariable(
      "REFRESH_TOKEN_COOKIE_NAME",
    );

  if (
    !COOKIE_NAME_PATTERN.test(
      cookieName,
    )
  ) {
    throw new Error(
      "REFRESH_TOKEN_COOKIE_NAME may only contain letters, numbers, underscores, and hyphens.",
    );
  }

  return cookieName;
}

/*
 * Los secretos se obtienen antes de construir
 * el objeto final para poder compararlos.
 *
 * Secrets are retrieved before building
 * the final object so they can be compared.
 */
const jwtAccessSecret =
  getJwtSecret(
    "JWT_ACCESS_SECRET",
  );

const jwtRefreshSecret =
  getJwtSecret(
    "JWT_REFRESH_SECRET",
  );

/*
 * Access Token y Refresh Token deben utilizar
 * secretos diferentes.
 *
 * Access Token and Refresh Token must use
 * different secrets.
 */
if (
  jwtAccessSecret ===
  jwtRefreshSecret
) {
  throw new Error(
    "JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different.",
  );
}

/*
 * Configuración validada de la aplicación.
 * Validated application configuration.
 *
 * Object.freeze evita modificaciones accidentales
 * durante la ejecución.
 *
 * Object.freeze prevents accidental changes
 * during application execution.
 */
export const env = Object.freeze({
  nodeEnvironment:
    getNodeEnvironment(),

  port:
    getPort(),

  clientOrigin:
    getClientOrigin(),

  mongodbUri:
    getRequiredEnvironmentVariable(
      "MONGODB_URI",
    ),

  mongodbDatabaseName:
    getRequiredEnvironmentVariable(
      "MONGODB_DATABASE_NAME",
    ),

  bcryptSaltRounds:
    getBcryptSaltRounds(),

  jwtAccessSecret,

  jwtAccessExpiresIn:
    getJwtDuration(
      "JWT_ACCESS_EXPIRES_IN",
    ),

  jwtRefreshSecret,

  jwtRefreshExpiresIn:
    getJwtDuration(
      "JWT_REFRESH_EXPIRES_IN",
    ),

  jwtIssuer:
    getRequiredEnvironmentVariable(
      "JWT_ISSUER",
    ),

  jwtAudience:
    getRequiredEnvironmentVariable(
      "JWT_AUDIENCE",
    ),

  refreshTokenCookieName:
    getRefreshTokenCookieName(),
});