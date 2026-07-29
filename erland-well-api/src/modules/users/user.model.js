import {
 mongoose
} from "mongoose";

const{ Schema, model, models} = mongoose;

import {
  USER_ROLES,
  USER_ROLE_VALUES,
} from "./user.constants.js";

/*
 * Esquema utilizado para guardar usuarios
 * de Erland Well Platform.
 *
 * Schema used to store Erland Well Platform
 * users.
 */
const userSchema = new Schema(
  {
    /*
     * Nombre visible del usuario.
     * User display name.
     */
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },

    /*
     * Correo utilizado para iniciar sesión.
     * Email maxlength: 120,
    },

    /*
     * Correo utilizado para iniciar sesión.
 used to sign in.
     *
     * lowercase normaliza el correo antes
     * de almacenarlo.
     *
     * lowercase normalizes the email before
     * storing it.
     */
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
      index: true,
    },

    /*
     * Hash seguro de la contraseña.
     *
     * Nunca almacenaremos la contraseña
     * original del usuario.
     *
     * Secure password hash.
     *
     * The user's original password
     * will never be stored.
     *
     * select: false evita devolver este campo
     * en consultas normales.
     *
     * select: false prevents returning this field
     * in normal queries.
     */
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    /*
     * Rol utilizado para controlar permisos.
     * Role used to control permissions.
     */
    role: {
      type: String,
      enum: USER_ROLE_VALUES,
      default: USER_ROLES.VIEWER,
      required: true,
      index: true,
    },

    /*
     * Compañía a la que pertenece el usuario.
     *
     * Será opcional temporalmente hasta crear
     * el módulo de compañías.
     *
     * Company to which the user belongs.
     *
     * It will temporarily remain optional until
     * the companies module is created.
     */
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      default: null,
      index: true,
    },

    /*
     * Indica si el usuario puede iniciar sesión.
     * Indicates whether the user can sign in.
     */
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    /*
     * Fecha del último inicio de sesión exitoso.
     * Date of the last successful sign-in.
     */
    lastLoginAt: {
      type: Date,
      default: null,
    },

    /*
     * Datos utilizados para eliminación lógica.
     * Data used for soft deletion.
     */
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    deletedAt: {
      type: Date,
      default: null,
    },

    deletedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    /*
     * Crea automáticamente createdAt y updatedAt.
     * Automatically creates createdAt and updatedAt.
     */
    timestamps: true,

    /*
     * Evita agregar el campo interno __v.
     * Prevents adding the internal __v field.
     */
    versionKey: false,

    /*
     * Nombre explícito de la colección MongoDB.
     * Explicit MongoDB collection name.
     */
    collection: "users",
  },
);

/*
 * Índice utilizado al buscar usuarios activos
 * pertenecientes a una compañía.
 *
 * Index used when searching active users
 * belonging to a company.
 */
userSchema.index({
  companyId: 1,
  isActive: 1,
  isDeleted: 1,
});

/*
 * Durante el modo watch evitamos registrar
 * el mismo modelo más de una vez.
 *
 * During watch mode, we prevent registering
 * the same model more than once.
 */
const User =
  models.User ??
  model("User", userSchema);

export default User;

// passwordHash
// → almacena el hash, nunca la contraseña original

// select: false
// → oculta el hash en consultas normales

// unique: true
// → crea un índice único para evitar correos repetidos

// companyId
// → relacionará al usuario con su compañía

// isDeleted
// → permite eliminación lógica sin borrar inmediatamente el registro