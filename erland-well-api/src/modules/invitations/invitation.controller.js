import { createInvitation, inspectInvitation } from "./invitation.service.js";
import { acceptInvitation } from "./invitationAcceptance.service.js";
import { listInvitations } from "./invitationListing.service.js";
import { revokeInvitation } from "./invitationRevocation.service.js";
/*
 * Crea una invitación para agregar
 * un engineer o viewer a una empresa.
 *
 * Creates an invitation to add
 * an engineer or viewer to a company.
 */
export async function createInvitationController(request, response, next) {
  try {
    /*
     * email y role provienen del cuerpo
     * previamente validado de la solicitud.
     *
     * email and role come from the previously
     * validated request body.
     */
    const { email, role } = request.body;

    /*
     * companyId e invitedBy provienen
     * exclusivamente del Access Token.
     *
     * companyId and invitedBy come
     * exclusively from the Access Token.
     */
    const { invitation, token } = await createInvitation({
      email,
      role,

      companyId: request.auth.companyId,

      invitedBy: request.auth.userId,
    });

    /*
     * Durante el desarrollo devolvemos temporalmente
     * el token para poder probar el flujo completo.
     *
     * During development, the token is temporarily
     * returned to test the complete flow.
     *
     * Posteriormente será enviado mediante
     * el servicio de correo electrónico.
     *
     * Later, it will be sent through
     * the email delivery service.
     */
    return response.status(201).json({
      status: "success",

      data: {
        invitation,

        invitationToken: token,
      },
    });
  } catch (error) {
    /*
     * Envía cualquier error al middleware
     * global de manejo de errores.
     *
     * Forwards any error to the global
     * error-handling middleware.
     */
    return next(error);
  }

  // El controlador utilizará:

  // request.body.email
  // request.body.role

  // request.auth.companyId
  // request.auth.userId
}

/*
 * Consulta la información pública
 * de una invitación mediante su token.
 *
 * Inspects the public information
 * of an invitation using its token.
 */
export async function inspectInvitationController(request, response, next) {
  try {
    /*
     * El token proviene del cuerpo
     * previamente validado.
     *
     * The token comes from the previously
     * validated request body.
     */
    const invitation = await inspectInvitation({
      token: request.body.token,
    });

    return response.status(200).json({
      status: "success",

      data: {
        invitation,
      },
    });
  } catch (error) {
    /*
     * Envía los errores al middleware
     * global de manejo de errores.
     *
     * Forwards errors to the global
     * error-handling middleware.
     */
    return next(error);
  }

  //   request.body.token
  //         ↓
  // inspectInvitation()
  //         ↓
  // validar token y estado
  //         ↓
  // HTTP 200 con vista pública
}

/*
 * Acepta una invitación y crea
 * la cuenta del nuevo usuario.
 *
 * Accepts an invitation and creates
 * the new user account.
 */
export async function acceptInvitationController(request, response, next) {
  try {
    /*
     * token, name y password provienen
     * del cuerpo previamente validado.
     *
     * token, name and password come
     * from the previously validated body.
     */
    const { token, name, password } = request.body;

    const { user, invitation } = await acceptInvitation({
      token,
      name,
      password,
    });

    return response.status(201).json({
      status: "success",

      data: {
        user,
        invitation,
      },
    });
  } catch (error) {
    /*
     * Envía los errores al middleware
     * global de manejo de errores.
     *
     * Forwards errors to the global
     * error-handling middleware.
     */
    return next(error);
  }

  //   request.body
  //   token
  //   name
  //   password
  //         ↓
  // acceptInvitation()
  //         ↓
  // crear usuario y aceptar invitación
  //         ↓
  // HTTP 201
}


/*
 * Revoca una invitación pendiente
 * perteneciente a la empresa del owner.
 *
 * Revokes a pending invitation
 * belonging to the owner's company.
 */
export async function revokeInvitationController(
  request,
  response,
  next,
) {
  try {
    /*
     * invitationId proviene del cuerpo
     * previamente validado.
     *
     * invitationId comes from the
     * previously validated request body.
     */
    const {
      invitationId,
    } = request.body;

    /*
     * companyId procede exclusivamente
     * del Access Token del owner.
     *
     * companyId comes exclusively
     * from the owner's Access Token.
     */
    const invitation =
      await revokeInvitation({
        invitationId,

        companyId:
          request.auth.companyId,
      });

    return response.status(200).json({
      status:
        "success",

      data: {
        invitation,
      },
    });
  } catch (error) {
    /*
     * Envía cualquier error al middleware
     * global de manejo de errores.
     *
     * Forwards any error to the global
     * error-handling middleware.
     */
    return next(error);
  }

  // request.body.invitationId
  //          ↓
  // request.auth.companyId
  //          ↓
  // revokeInvitation()
  //          ↓
  // status: revoked
  //          ↓
  // HTTP 200
}


/*
 * Lista las invitaciones pertenecientes
 * a la empresa del owner autenticado.
 *
 * Lists the invitations belonging
 * to the authenticated owner's company.
 */
export async function listInvitationsController(
  request,
  response,
  next,
) {
  try {
    /*
     * companyId procede exclusivamente
     * del Access Token del owner.
     *
     * companyId comes exclusively
     * from the owner's Access Token.
     */
    const invitations =
      await listInvitations({
        companyId:
          request.auth.companyId,
      });

    return response.status(200).json({
      status:
        "success",

      data: {
        invitations,
      },
    });
  } catch (error) {
    /*
     * Envía cualquier error al middleware
     * global de manejo de errores.
     *
     * Forwards any error to the global
     * error-handling middleware.
     */
    return next(error);
  }

  // request.auth.companyId
  //          ↓
  // listInvitations()
  //          ↓
  // invitaciones de la empresa
  //          ↓
  // HTTP 200
}