import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.middleware.js";

import { authorize } from "../../middleware/authorize.middleware.js";

import { validateBody } from "../../middleware/validate.middleware.js";

import { USER_ROLES } from "../users/user.constants.js";

import {
  createWorkspaceController,
  getWorkspaceByIdController,
  listWorkspacesController,
  updateWorkspaceController,
} from "./workspace.controller.js";

import { createWorkspaceSchema, updateWorkspaceSchema} from "./workspace.schemas.js";

/*
 * Router encargado de administrar
 * los endpoints de Workspaces.
 *
 * Router responsible for managing
 * Workspace endpoints.
 */
const workspaceRouter = Router();

/*
 * Lista los Workspaces activos pertenecientes
 * a la empresa del usuario autenticado.
 *
 * Lists active Workspaces belonging
 * to the authenticated user's company.
 *
 * Los tres roles pueden consultar Workspaces:
 *
 * All three roles may list Workspaces:
 *
 * - owner;
 * - engineer;
 * - viewer.
 */

// GET /api/workspaces
//          ↓
// authenticate
//          ↓
// authorize(owner, engineer, viewer)
//          ↓
// listWorkspacesController
//          ↓
// listWorkspaces()
//          ↓
// HTTP 200

workspaceRouter.get(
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
   * Permite consultar Workspaces a todos
   * los roles autenticados de la empresa.
   *
   * Allows every authenticated company role
   * to list Workspaces.
   */
  authorize(USER_ROLES.OWNER, USER_ROLES.ENGINEER, USER_ROLES.VIEWER),

  /*
   * companyId será obtenido exclusivamente
   * desde request.auth.
   *
   * companyId will be obtained exclusively
   * from request.auth.
   */
  listWorkspacesController,
);


/*
 * Recupera un Workspace activo mediante
 * su identificador.
 *
 * Retrieves an active Workspace
 * by its identifier.
 *
 * Los tres roles pueden abrir Workspaces
 * pertenecientes a su propia empresa.
 *
 * All three roles may open Workspaces
 * belonging to their own company.
 */

// GET /api/workspaces/:workspaceId
//                 ↓
// authenticate
//                 ↓
// authorize(owner, engineer, viewer)
//                 ↓
// getWorkspaceByIdController
//                 ↓
// getWorkspaceById()
//                 ↓
// HTTP 200 o HTTP 404

workspaceRouter.get(
  "/:workspaceId",

  /*
   * Verifica el Access Token
   * y crea request.auth.
   *
   * Verifies the Access Token
   * and creates request.auth.
   */
  authenticate,

  /*
   * Permite acceso de lectura a owner,
   * engineer y viewer.
   *
   * Allows read access to owner,
   * engineer, and viewer.
   */
  authorize(
    USER_ROLES.OWNER,
    USER_ROLES.ENGINEER,
    USER_ROLES.VIEWER,
  ),

  /*
   * workspaceId se obtiene desde request.params
   * y companyId desde request.auth.
   *
   * workspaceId is obtained from request.params
   * and companyId from request.auth.
   */
  getWorkspaceByIdController,
);


/*
 * Actualiza parcialmente un Workspace activo
 * mediante su identificador.
 *
 * Partially updates an active Workspace
 * by its identifier.
 *
 * Solamente owner y engineer pueden guardar
 * modificaciones realizadas en el Viewer.
 *
 * Only owner and engineer may save
 * modifications made in the Viewer.
 */

// PATCH /api/workspaces/:workspaceId
//                  ↓
// authenticate
//                  ↓
// authorize(owner, engineer)
//                  ↓
// validateBody(updateWorkspaceSchema)
//                  ↓
// updateWorkspaceController
//                  ↓
// updateWorkspace()
//                  ↓
// HTTP 200

workspaceRouter.patch(
  "/:workspaceId",

  /*
   * Verifica el Access Token
   * y crea request.auth.
   *
   * Verifies the Access Token
   * and creates request.auth.
   */
  authenticate,

  /*
   * Permite modificar Workspaces únicamente
   * a owner y engineer.
   *
   * Allows only owner and engineer
   * to modify Workspaces.
   */
  authorize(
    USER_ROLES.OWNER,
    USER_ROLES.ENGINEER,
  ),

  /*
   * Valida y transforma name y/o viewerState.
   *
   * Validates and transforms name
   * and/or viewerState.
   *
   * También rechaza:
   *
   * It also rejects:
   *
   * - objetos vacíos;
   * - empty objects;
   *
   * - campos controlados por el backend;
   * - backend-controlled fields;
   *
   * - estados técnicos incompletos.
   * - incomplete technical states.
   */
  validateBody(
    updateWorkspaceSchema,
  ),

  /*
   * workspaceId procede de request.params.
   * companyId y userId proceden de request.auth.
   *
   * workspaceId comes from request.params.
   * companyId and userId come from request.auth.
   */
  updateWorkspaceController,
);



/*
 * Crea un nuevo Workspace utilizando
 * el estado técnico enviado por el Viewer.
 *
 * Creates a new Workspace using
 * the technical state submitted by the Viewer.
 *
 * Los roles owner y engineer pueden crear
 * Workspaces dentro de su empresa.
 *
 * Owner and engineer roles may create
 * Workspaces inside their company.
 *
 * Los usuarios viewer tendrán acceso
 * únicamente de lectura en futuras rutas.
 *
 * Viewer users will have read-only access
 * through future routes.
 */

// POST /api/workspaces
//          ↓
// authenticate
//          ↓
// authorize(owner, engineer)
//          ↓
// validateBody(createWorkspaceSchema)
//          ↓
// createWorkspaceController
//          ↓
// createWorkspace()
//          ↓
// MongoDB
//          ↓
// HTTP 201

workspaceRouter.post(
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
   * Permite crear Workspaces a usuarios
   * owner y engineer.
   *
   * Allows owner and engineer users
   * to create Workspaces.
   */
  authorize(USER_ROLES.OWNER, USER_ROLES.ENGINEER),

  /*
   * Valida y transforma el cuerpo antes
   * de ejecutar el controlador.
   *
   * Validates and transforms the body before
   * executing the controller.
   *
   * Entre otras acciones:
   *
   * Among other actions:
   *
   * - limpia el nombre;
   * - normaliza Vertical Section Direction;
   * - valida Planned y Actual;
   * - comprueba MD y Date/Time crecientes;
   * - rechaza resultados calculados.
   *
   * - trims the name;
   * - normalizes Vertical Section Direction;
   * - validates Planned and Actual;
   * - checks increasing MD and Date/Time;
   * - rejects calculated results.
   */
  validateBody(createWorkspaceSchema),

  /*
   * Obtiene la empresa y el usuario
   * exclusivamente desde request.auth.
   *
   * Gets the company and user
   * exclusively from request.auth.
   */
  createWorkspaceController,
);

export default workspaceRouter;
