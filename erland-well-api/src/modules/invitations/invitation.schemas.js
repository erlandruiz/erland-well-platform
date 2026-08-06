import { z } from "zod";

import { INVITABLE_USER_ROLES } from "./invitation.constants.js";

/*
 * Valida los datos enviados por un owner
 * al crear una nueva invitación.
 *
 * Validates the data submitted by an owner
 * when creating a new invitation.
 */
export const createInvitationSchema = z
  .object({
    /*
     * Correo electrónico de la persona
     * que recibirá la invitación.
     *
     * Email address of the person
     * who will receive the invitation.
     */
    email: z.string().trim().toLowerCase().email().max(254),

    /*
     * Solo se puede invitar a usuarios
     * con rol engineer o viewer.
     *
     * Only users with the engineer
     * or viewer role can be invited.
     */
    role: z.enum([...INVITABLE_USER_ROLES]),
  })

  /*
   * Rechaza propiedades adicionales
   * que no formen parte del contrato.
   *
   * Rejects additional properties
   * that are not part of the contract.
   */
  .strict();

//     El cliente solamente enviará:

// {
//   "email": "engineer@example.com",
//   "role": "engineer"
// }

// No recibiremos estos campos desde el cuerpo:

// companyId
// invitedBy
// status
// tokenDigest
// expiresAt

// Se obtendrán o generarán dentro del backend:

// companyId  → request.auth.companyId
// invitedBy  → request.auth.userId
// status     → pending por defecto
// token      → generado criptográficamente
// expiresAt  → calculado por el servidor

/*
 * Valida el token enviado para consultar
 * o aceptar una invitación.
 *
 * Validates the token submitted to inspect
 * or accept an invitation.
 */
export const invitationTokenSchema = z
  .object({
    /*
     * Los tokens actuales contienen 32 bytes
     * codificados como      /*
     * Los tokens actuales contienen 32 bytes
     * codificados como base64url.
     *
     * Current tokens contain 32 bytes
     * encoded as base64url.
     */
    token: z
      .string()
      .trim()
      .length(43)
      .regex(/^[A-Za-z0-9_-]+$/, "Invitation token has an invalid format."),
  })

  /*
   * Impide enviar campos internos
   * junto con el token.
   *
   * Prevents internal fields from being
   * submitted together with the token.
   */
  .strict();

/*
 * Valida los datos utilizados para aceptar
 * una invitación y crear la cuenta.
 *
 * Validates the data used to accept
 * an invitation and create the account.
 */
export const acceptInvitationSchema = z
  .object({
    /*
     * Token secreto recibido
     * mediante la invitación.
     *
     * Secret token received
     * through the invitation.
     */
    token: z
      .string()
      .trim()
      .length(43)
      .regex(/^[A-Za-z0-9_-]+$/, "Invitation token has an invalid format."),

    /*
     * Nombre público del nuevo usuario.
     *
     * Public name of the new user.
     */
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters.")
      .max(100, "Name cannot exceed 100 characters."),

    /*
       * Contraseña segura establecida
       * por la persona invit 100 characters.",
        ),

      /*
       * Contraseña segura establecida
       * porada.
       *
       * Secure password established
       * by the invited person.
       */
    password: z
      .string()
      .min(12, "Password must contain at least 12 characters.")
      .max(128, "Password cannot exceed 128 characters.")
      .regex(/[a-z]/, "Password must contain a lowercase letter.")
      .regex(/[A-Z]/, "Password must contain an uppercase letter.")
      .regex(/[0-9]/, "Password must contain a number.")
      .regex(/[^A-Za-z0-9]/, "Password must contain a special character."),
  })

  /*
   * Impide que el invitado seleccione
   * manualmente role o companyId.
   *
   * Prevents the invitee from manually
   * selecting role or companyId.
   */
  .strict();



  /*
 * Valida el identificador de la invitación
 * que un owner desea revocar.
 *
 * Validates the invitation identifier
 * that an owner wants to revoke.
 */
export const revokeInvitationSchema = z
  .object({
    /*
     * Identificador MongoDB de la invitación.
     *
     * MongoDB identifier of the invitation.
     */
    invitationId: z
      .string({
        error:
          "Invitation id must be a string.",
      })
      .trim()
      .regex(
        /^[A-Fa-f0-9]{24}$/,
        "Invitation id has an invalid format.",
      ),
  })

  /*
   * Impide enviar companyId, status
   * u otros campos internos.
   *
   * Prevents submitting companyId, status,
   * or other internal fields.
   */
  .strict();


//   Este esquema permitirá únicamente:

// {
//   "invitationId": "6a67e2433a9141c03ec6e8ff"
// }