import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.middleware.js";

import { authorize } from "../../middleware/authorize.middleware.js";

import { validateBody } from "../../middleware/validate.middleware.js";

import { USER_ROLES } from "../users/user.constants.js";

import {
  acceptInvitationController,
  createInvitationController,
  inspectInvitationController,
  listInvitationsController,
  revokeInvitationController,
} from "./invitation.controller.js";

import {
  acceptInvitationSchema,
  createInvitationSchema,
  invitationTokenSchema,
  revokeInvitationSchema,
} from "./invitation.schemas.js";

/*
 * Router encargado de administrar
 * los endpoints de invitaciones.
 *
 * Router responsible for managing
 * invitation endpoints.
 */
const invitationRouter = Router();

/*
 * Consulta una invitación mediante
 * el token recibido por el invitado.
 *
 * Inspects an invitation using
 * the token received by the invitee.
 *
 * Esta ruta es pública porque el invitado
 * todavía no tiene una cuenta autenticada.
 *
 * This route is public because the invitee
 * does not have an authenticated account yet.
 */

// POST /api/invitations/inspect
//           ↓
// validateBody(invitationTokenSchema)
//           ↓
// inspectInvitationController
//           ↓
// inspectInvitation
//           ↓
// información pública de la invitación

invitationRouter.post(
  "/inspect",

  validateBody(invitationTokenSchema),

  inspectInvitationController,
);

/*
 * Acepta una invitación y crea
 * la cuenta del usuario invitado.
 *
 * Accepts an invitation and creates
 * the invited user's account.
 *
 * Esta ruta es pública porque el invitado
 * todavía no tiene una cuenta autenticada.
 *
 * This route is public because the invitee
 * does not have an authenticated account yet.
 */

// POST /api/invitations/accept
//           ↓
// validateBody(acceptInvitationSchema)
//           ↓
// acceptInvitationController
//           ↓
// acceptInvitation()
//           ↓
// crear usuario y aceptar invitación
//           ↓
// HTTP 201
invitationRouter.post(
  "/accept",

  validateBody(
    acceptInvitationSchema,
  ),

  acceptInvitationController,
);


/*
 * Revoca una invitación pendiente
 * perteneciente a la empresa del owner.
 *
 * Revokes a pending invitation
 * belonging to the owner's company.
 *
 * Solo los owners autenticados
 * pueden acceder a esta ruta.
 *
 * Only authenticated owners
 * can access this route.
 */

// POST /api/invitations/revoke
//           ↓
// authenticate
//           ↓
// authorize(owner)
//           ↓
// validateBody(revokeInvitationSchema)
//           ↓
// revokeInvitationController
//           ↓
// revokeInvitation()
//           ↓
// status: revoked
//           ↓
// HTTP 200

invitationRouter.post(
  "/revoke",

  /*
   * Verifica el Access Token
   * y crea request.auth.
   *
   * Verifies the Access Token
   * and creates request.auth.
   */
  authenticate,

  /*
   * Permite revocar invitaciones
   * únicamente a usuarios owner.
   *
   * Allows only owner users
   * to revoke invitations.
   */
  authorize(USER_ROLES.OWNER),

  /*
   * Valida invitationId antes
   * de ejecutar el controlador.
   *
   * Validates invitationId before
   * executing the controller.
   */
  validateBody(
    revokeInvitationSchema,
  ),

  revokeInvitationController,
);

/*
 * Lista las invitaciones pertenecientes
 * a la empresa del owner autenticado.
 *
 * Lists the invitations belonging
 * to the authenticated owner's company.
 *
 * Solo los owners autenticados
 * pueden consultar este listado.
 *
 * Only authenticated owners
 * can access this list.
 */

// GET /api/invitations
//           ↓
// authenticate
//           ↓
// authorize(owner)
//           ↓
// listInvitationsController
//           ↓
// listInvitations()
//           ↓
// invitaciones de la empresa
//           ↓
// HTTP 200

invitationRouter.get(
  "/",

  /*
   * Verifica el Access Token
   * y crea request.auth.
   *
   * Verifies the Access Token
   * and creates request.auth.
   */
  authenticate,

  /*
   * Permite consultar invitaciones
   * únicamente a usuarios owner.
   *
   * Allows only owner users
   * to list invitations.
   */
  authorize(USER_ROLES.OWNER),

  listInvitationsController,
);

/*
 * Crea una nueva invitación.
 *
 * Creates a new invitation.
 *
 * Solo los owners autenticados
 * pueden acceder a esta ruta.
 *
 * Only authenticated owners
 * can access this route.
 */

invitationRouter.post(
  "/",

  /*
   * Verifica el Access Token
   * y crea request.auth.
   *
   * Verifies the Access Token
   * and creates request.auth.
   */
  authenticate,

  /*
   * Permite el acceso únicamente
   * a usuarios con rol owner.
   *
   * Allows access only
   * to users with the owner role.
   */
  authorize(USER_ROLES.OWNER),

  /*
   * Valida email y role antes
   * de ejecutar el controlador.
   *
   * Validates email and role before
   * executing the controller.
   */
  validateBody(createInvitationSchema),

  createInvitationController,
  // La ruta final será:

  // POST /api/invitations

  // Y seguirá este orden:

  // authenticate
  //       ↓
  // verifica el Access Token

  // authorize(owner)
  //       ↓
  // comprueba que sea owner

  // validateBody
  //       ↓
  // valida email y role

  // createInvitationController
  //       ↓
  // crea la invitación
);

export default invitationRouter;
