import {
  createWorkspace,
} from "./workspace.service.js";

import { listWorkspaces } from "./workspaceListing.service.js";

import {
  getWorkspaceById,
} from "./workspaceRetrieval.service.js";

import {
  updateWorkspace,
} from "./workspaceUpdate.service.js";

/*
 * Crea un nuevo Workspace utilizando
 * el estado técnico enviado por el Viewer.
 *
 * Creates a new Workspace using
 * the technical state submitted by the Viewer.
 */
export async function createWorkspaceController(
  request,
  response,
  next,
) {
  try {
    /*
     * name y viewerState provienen del cuerpo
     * previamente validado de la solicitud.
     *
     * name and viewerState come from the
     * previously validated request body.
     */
    const {
      name,
      viewerState,
    } = request.body;

    /*
     * companyId y createdBy proceden
     * exclusivamente del Access Token.
     *
     * companyId and createdBy come
     * exclusively from the Access Token.
     *
     * El cliente nunca puede decidir
     * a qué empresa pertenece el Workspace
     * ni qué usuario aparece como creador.
     *
     * The client can never decide which
     * company owns the Workspace or which
     * user appears as its creator.
     */
    const workspace =
      await createWorkspace({
        name,

        viewerState,

        companyId:
          request.auth.companyId,

        createdBy:
          request.auth.userId,
      });

    /*
     * La creación correcta devuelve HTTP 201.
     *
     * Successful creation returns HTTP 201.
     */
    return response.status(201).json({
      status:
        "success",

      data: {
        workspace,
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

  /*
   * Flujo del controlador:
   *
   * Controller flow:
   *
   * request.body.name
   * request.body.viewerState
   *          ↓
   * request.auth.companyId
   * request.auth.userId
   *          ↓
   * createWorkspace()
   *          ↓
   * HTTP 201
   */
}


/*
 * Lista los Workspaces activos pertenecientes
 * a la empresa del usuario autenticado.
 *
 * Lists active Workspaces belonging
 * to the authenticated user's company.
 */
export async function listWorkspacesController(
  request,
  response,
  next,
) {
  try {
    /*
     * companyId procede exclusivamente
     * del Access Token.
     *
     * companyId comes exclusively
     * from the Access Token.
     *
     * El cliente no puede consultar Workspaces
     * pertenecientes a otra empresa enviando
     * un companyId manualmente.
     *
     * The client cannot query Workspaces
     * belonging to another company by manually
     * submitting a companyId.
     */
    const workspaces =
      await listWorkspaces({
        companyId:
          request.auth.companyId,
      });

    /*
     * Un listado correcto devuelve HTTP 200,
     * incluso cuando el arreglo está vacío.
     *
     * A successful listing returns HTTP 200,
     * even when the array is empty.
     */
    return response.status(200).json({
      status:
        "success",

      data: {
        workspaces,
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

  /*
   * Flujo del controlador:
   *
   * Controller flow:
   *
   * request.auth.companyId
   *          ↓
   * listWorkspaces()
   *          ↓
   * Workspaces activos de la empresa
   *          ↓
   * HTTP 200
   */
}

/*
 * Recupera un Workspace específico perteneciente
 * a la empresa del usuario autenticado.
 *
 * Retrieves a specific Workspace belonging
 * to the authenticated user's company.
 */
export async function getWorkspaceByIdController(
  request,
  response,
  next,
) {
  try {
    /*
     * workspaceId procede de los parámetros
     * definidos en la ruta.
     *
     * workspaceId comes from the parameters
     * defined in the route.
     *
     * companyId procede exclusivamente
     * del Access Token autenticado.
     *
     * companyId comes exclusively
     * from the authenticated Access Token.
     */
    const workspace =
      await getWorkspaceById({
        workspaceId:
          request.params.workspaceId,

        companyId:
          request.auth.companyId,
      });

    /*
     * Devuelve el Workspace público
     * mediante HTTP 200.
     *
     * Returns the public Workspace
     * through HTTP 200.
     */
    return response.status(200).json({
      status:
        "success",

      data: {
        workspace,
      },
    });
  } catch (error) {
    /*
     * Envía los errores de validación,
     * autorización, ausencia o persistencia
     * al middleware global.
     *
     * Forwards validation, authorization,
     * absence, or persistence errors
     * to the global middleware.
     */
    return next(error);
  }

  /*
   * Flujo del controlador:
   *
   * Controller flow:
   *
   * request.params.workspaceId
   * request.auth.companyId
   *            ↓
   * getWorkspaceById()
   *            ↓
   * Workspace público
   *            ↓
   * HTTP 200
   */
}


/*
 * Actualiza parcialmente un Workspace activo
 * perteneciente a la empresa autenticada.
 *
 * Partially updates an active Workspace
 * belonging to the authenticated company.
 */
export async function updateWorkspaceController(
  request,
  response,
  next,
) {
  try {
    /*
     * workspaceId procede de los parámetros
     * definidos en la ruta.
     *
     * workspaceId comes from the parameters
     * defined in the route.
     *
     * companyId y userId proceden exclusivamente
     * del Access Token autenticado.
     *
     * companyId and userId come exclusively
     * from the authenticated Access Token.
     */
    const workspace =
      await updateWorkspace({
        workspaceId:
          request.params.workspaceId,

        companyId:
          request.auth.companyId,

        updatedBy:
          request.auth.userId,

        /*
         * El cuerpo ya habrá sido validado
         * y transformado por validateBody().
         *
         * The body will already have been
         * validated and transformed by validateBody().
         */
        updates:
          request.body,
      });

    /*
     * Devuelve el Workspace actualizado
     * mediante HTTP 200.
     *
     * Returns the updated Workspace
     * through HTTP 200.
     */
    return response.status(200).json({
      status:
        "success",

      data: {
        workspace,
      },
    });
  } catch (error) {
    /*
     * Envía los errores al middleware global
     * de manejo de errores.
     *
     * Forwards errors to the global
     * error-handling middleware.
     */
    return next(error);
  }

  /*
   * Flujo del controlador:
   *
   * Controller flow:
   *
   * request.params.workspaceId
   * request.auth.companyId
   * request.auth.userId
   * request.body
   *          ↓
   * updateWorkspace()
   *          ↓
   * Workspace actualizado
   *          ↓
   * HTTP 200
   */
}