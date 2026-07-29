import {
mongoose
} from "mongoose";

const {Schema, model, models} = mongoose;

import {
  INVITABLE_USER_ROLES,
  INVITATION_STATUSES,
  INVITATION_STATUS_VALUES,
} from "./invitation.constants.js";

/*
 * Define la estructura persistente
 * de una invitación de usuario.
 *
 * Defines the persistent structure
 * of a user invitation.
 */
const invitationSchema =
  new Schema(
    {
      /*
       * Correo electrónico de la persona invitada.
       *
       * Email address of the invited person.
       */
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
      },

      /*
       * Rol que recibirá el usuario
       * después de aceptar la invitación.
       *
       * Role the user will receive
       * after accepting the invitation.
       */
      role: {
        type: String,
        enum: INVITABLE_USER_ROLES,
        required: true,
      },

      /*
       * Empresa a la que será agregado
       * el usuario invitado.
       *
       * Company to which the invited
       * user will be added.
       */
      companyId: {
        type: Schema.Types.ObjectId,
        ref: "Company",
        required: true,
      },

      /*
       * Owner que creó la invitación.
       *
       * Owner who created the invitation.
       */
      invitedBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      /*
       * Hash SHA-256 del token.
       * Nunca almacenamos el token original.
       *
       * SHA-256 digest of the token.
       * The original token is never stored.
       */
      tokenDigest: {
        type: String,
        required: true,
        unique: true,
        select: false,
      },

      /*
       * Estado actual de la invitación.
       *
       * Current invitation status.
       */
      status: {
        type: String,
        enum: INVITATION_STATUS_VALUES,
        default:
          INVITATION_STATUSES.PENDING,
        required: true,
      },

      /*
       * Fecha límite para aceptar
       * la invitación.
       *
       * Deadline for accepting
       * the invitation.
       */
      expiresAt: {
        type: Date,
        required: true,
      },

      /*
       * Fecha en que fue aceptada.
       *
       * Date when it was accepted.
       */
      acceptedAt: {
        type: Date,
        default: null,
      },

      /*
       * Fecha en que fue revocada
       * por un owner.
       *
       * Date when it was revoked
       * by an owner.
       */
      revokedAt: {
        type: Date,
        default: null,
      },

      /*
       * Usuario creado después
       * de aceptar la invitación.
       *
       * User created after
       * accepting the invitation.
       */
      acceptedUserId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
    },
    {
      timestamps: true,
      collection: "invitations",
    },
  );

/*
 * Solo puede existir una invitación pendiente
 * para el mismo correo dentro de una empresa.
 *
 * Only one pending invitation can exist
 * for the same email within a company.
 */
invitationSchema.index(
  {
    companyId: 1,
    email: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      status:
        INVITATION_STATUSES.PENDING,
    },
  },
);

/*
 * Optimiza la consulta de invitaciones
 * por empresa y fecha de creación.
 *
 * Optimizes invitation queries
 * by company and creation date.
 */
invitationSchema.index({
  companyId: 1,
  createdAt: -1,
});

/*
 * Optimiza la búsqueda de invitaciones
 * pendientes que han vencido.
 *
 * Optimizes the lookup of pending
 * invitations that have expired.
 */
invitationSchema.index({
  status: 1,
  expiresAt: 1,
});

/*
 * Evita recompilar el modelo durante
 * pruebas o recargas en desarrollo.
 *
 * Prevents recompiling the model during
 * tests or development reloads.
 */
const Invitation =
  models.Invitation ||
  model(
    "Invitation",
    invitationSchema,
  );

export default Invitation;

// Este modelo guarda:
// email
// role
// companyId
// invitedBy
// tokenDigest
// status
// expiresAt
// acceptedAt
// revokedAt
// acceptedUserId