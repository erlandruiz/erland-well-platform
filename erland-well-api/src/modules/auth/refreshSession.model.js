import {
  mongoose
} from "mongoose";
const {Schema, model, models} = mongoose;

/*
 * Representa una sesión persistente
 * asociada a un Refresh Token.
 *
 * Represents a persistent session
 * associated with a Refresh Token.
 */
const refreshSessionSchema =
  new Schema(
    {
      /*
       * Usuario propietario de la sesión.
       *
       * User who owns the session.
       */
      userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },

      /*
       * Huella digital del Refresh Token.
       *
       * Nunca almacenaremos el token original
       * dentro de MongoDB.
       *
       * Refresh Token digest.
       *
       * We will never store the original token
       * inside MongoDB.
       */
      tokenDigest: {
        type: String,
        required: true,
        select: false,
      },

      /*
       * Fecha en la que expira la sesión.
       *
       * Date when the session expires.
       */
      expiresAt: {
        type: Date,
        required: true,
      },

      /*
       * Fecha de revocación.
       *
       * null significa que la sesión continúa
       * activa mientras no haya expirado.
       *
       * Revocation date.
       *
       * null means the session remains active
       * while it has not expired.
       */
      revokedAt: {
        type: Date,
        default: null,
      },

      /*
       * Sesión que reemplazó a esta durante
       * la rotación del Refresh Token.
       *
       * Session that replaced this one during
       * Refresh Token rotation.
       */
      replacedBySessionId: {
        type: Schema.Types.ObjectId,
        ref: "RefreshSession",
        default: null,
      },

      /*
       * Última vez que la sesión fue utilizada.
       *
       * Last time the session was used.
       */
      lastUsedAt: {
        type: Date,
        default: null,
      },

      /*
       * Información básica del navegador
       * o cliente que inició la sesión.
       *
       * Basic information about the browser
       * or client that created the session.
       */
      userAgent: {
        type: String,
        trim: true,
        maxlength: 500,
        default: null,
      },

      /*
       * Dirección IP asociada al inicio
       * de la sesión.
       *
       * IP address associated with
       * the session creation.
       */
      ipAddress: {
        type: String,
        trim: true,
        maxlength: 64,
        default: null,
      },
    },
    {
      timestamps: true,
      versionKey: false,
      collection: "refresh_sessions",
    },
  );

/*
 * Facilita la búsqueda de sesiones activas
 * pertenecientes a un usuario.
 *
 * Makes it easier to find active sessions
 * belonging to a user.
 */
refreshSessionSchema.index({
  userId: 1,
  revokedAt: 1,
  expiresAt: 1,
});

/*
 * Índice TTL de MongoDB.
 *
 * MongoDB eliminará automáticamente las
 * sesiones después de su fecha de expiración.
 *
 * MongoDB TTL index.
 *
 * MongoDB will automatically remove sessions
 * after their expiration date.
 */
refreshSessionSchema.index(
  {
    expiresAt: 1,
  },
  {
    expireAfterSeconds: 0,
  },
);

/*
 * Reutiliza el modelo cuando ya existe.
 *
 * Esto evita errores durante pruebas,
 * recargas y desarrollo con watch mode.
 *
 * Reuses the model when it already exists.
 *
 * This prevents errors during tests,
 * reloads, and development watch mode.
 */
const RefreshSession =
  models.RefreshSession ??
  model(
    "RefreshSession",
    refreshSessionSchema,
  );

export default RefreshSession;

// El Refresh Token real se enviará únicamente mediante una cookie httpOnly. MongoDB conservará una huella del token para poder validar y revocar la sesión sin almacenar la credencial original.