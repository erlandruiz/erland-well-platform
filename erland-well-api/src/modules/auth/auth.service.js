import { Types } from "mongoose";
import { AppError } from "../../errors/AppError.js";

import User from "../users/user.model.js";

import { verifyPassword } from "./password.service.js";

/*
 * Convierte un documento de usuario
 * en una respuesta pública y segura.
 *
 * Converts a user document into
 * a safe public response.
 */
function createPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,

    companyId: user.companyId ? user.companyId.toString() : null,

    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}


/*
 * Inicia sesión comprobando el correo
 * y la contraseña del usuario.
 *
 * Signs a user in by checking
 * their email address and password.
 */
export async function loginUser({ email, password }) {
  /*
   * passwordHash está oculto mediante
   * select: false en el modelo.
   *
   * Por eso debe solicitarse explícitamente
   * durante el inicio de sesión.
   *
   * passwordHash is hidden through
   * select: false in the model.
   *
   * Therefore, it must be explicitly selected
   * during sign-in.
   */
  const user = await User.findOne({
    email,
    isActive: true,
    isDeleted: false,
  })
    .select("+passwordHash")
    .exec();

  /*
   * Utilizamos el mismo error cuando el correo
   * no existe o la contraseña es incorrecta.
   *
   * Esto evita revelar qué correos están
   * registrados en la plataforma.
   *
   * We use the same error when the email
   * does not exist or the password is incorrect.
   *
   * This prevents revealing which email addresses
   * are registered on the platform.
   */
  if (!user) {
    throw new AppError({
      message: "The email or password is incorrect.",

      statusCode: 401,

      code: "INVALID_CREDENTIALS",
    });
  }

  const isPasswordValid = await verifyPassword(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError({
      message: "The email or password is incorrect.",

      statusCode: 401,

      code: "INVALID_CREDENTIALS",
    });
  }

  /*
   * Registra la fecha del último inicio
   * de sesión correcto.
   *
   * Records the date of the latest
   * successful sign-in.
   */
  user.lastLoginAt = new Date();

  await user.save();

  /*
   * createPublicUser elimina passwordHash
   * de la respuesta pública.
   *
   * createPublicUser removes passwordHash
   * from the public response.
   */
  return createPublicUser(user);
}



/*
 * Obtiene la información pública
 * del usuario autenticado.
 *
 * Gets the public information
 * of the authenticated user.
 */
export async function getCurrentUser({ userId }) {
  const normalizedUserId = typeof userId === "string" ? userId.trim() : userId;

  /*
   * Aunque authenticate ya comprueba el ObjectId,
   * el servicio también valida su entrada.
   *
   * Although authenticate already checks the ObjectId,
   * the service also validates its input.
   */
  if (!Types.ObjectId.isValid(normalizedUserId)) {
    throw new AppError({
      message: "A valid authenticated user is required.",

      statusCode: 401,

      code: "AUTHENTICATION_REQUIRED",
    });
  }

  /*
   * Confirma que el usuario continúe activo
   * y no haya sido eliminado.
   *
   * Confirms that the user remains active
   * and has not been deleted.
   */
  const user = await User.findOne({
    _id: normalizedUserId,
    isActive: true,
    isDeleted: false,
  })
    .select("_id name email role companyId isActive createdAt updatedAt")
    .exec();

  /*
   * Un Access Token puede seguir vigente durante
   * algunos minutos después de desactivar al usuario.
   *
   * An Access Token may remain valid for a few minutes
   * after the user has been disabled.
   */
  if (!user) {
    throw new AppError({
      message: "The authenticated user is no longer available.",

      statusCode: 401,

      code: "AUTHENTICATED_USER_NOT_AVAILABLE",
    });
  }

  return createPublicUser(user);

  //   Access Token válido
  //         ↓
  // request.auth.userId
  //         ↓
  // getCurrentUser()
  //         ↓
  // comprobar usuario activo
  //         ↓
  // devolver información pública
}
