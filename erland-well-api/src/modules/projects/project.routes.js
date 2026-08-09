import {
  Router,
} from "express";

import {
  authenticate,
} from "../../middleware/authenticate.middleware.js";

import {
  authorize,
} from "../../middleware/authorize.middleware.js";

import {
  validateBody,
} from "../../middleware/validate.middleware.js";

import {
  USER_ROLES,
} from "../users/user.constants.js";

import {
  createProjectController,
  getProjectByIdController,
  listProjectsController,
  updateProjectController,
} from "./project.controller.js";

import {
  createProjectSchema,
  updateProjectSchema,
} from "./project.schemas.js";

/*
 * Router encargado de administrar
 * los endpoints de Projects.
 *
 * Router responsible for managing
 * Project endpoints.
 */
const projectRouter =
  Router();

/*
 * Lista los Projects activos pertenecientes
 * a la empresa del usuario autenticado.
 *
 * Lists active Projects belonging
 * to the authenticated user's company.
 *
 * Los tres roles pueden consultar Projects:
 *
 * All three roles may list Projects:
 *
 * - owner;
 * - engineer;
 * - viewer.
 */

// GET /api/projects
//          ↓
// authenticate
//          ↓
// authorize(owner, engineer, viewer)
//          ↓
// listProjectsController
//          ↓
// listProjects()
//          ↓
// HTTP 200

projectRouter.get(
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
   * Permite consultar Projects a todos
   * los roles autenticados de la empresa.
   *
   * Allows every authenticated company role
   * to list Projects.
   */
  authorize(
    USER_ROLES.OWNER,
    USER_ROLES.ENGINEER,
    USER_ROLES.VIEWER,
  ),

  /*
   * companyId será obtenido exclusivamente
   * desde request.auth.
   *
   * companyId will be obtained exclusively
   * from request.auth.
   */
  listProjectsController,
);

/*
 * Recupera un Project activo mediante
 * su identificador.
 *
 * Retrieves an active Project
 * by its identifier.
 *
 * Los tres roles pueden abrir Projects
 * pertenecientes a su propia empresa.
 *
 * All three roles may open Projects
 * belonging to their own company.
 */

// GET /api/projects/:projectId
//                 ↓
// authenticate
//                 ↓
// authorize(owner, engineer, viewer)
//                 ↓
// getProjectByIdController
//                 ↓
// getProjectById()
//                 ↓
// HTTP 200 o HTTP 404

projectRouter.get(
  "/:projectId",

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
   * projectId se obtiene desde request.params
   * y companyId desde request.auth.
   *
   * projectId is obtained from request.params
   * and companyId from request.auth.
   */
  getProjectByIdController,
);

/*
 * Actualiza parcialmente un Project activo
 * mediante su identificador.
 *
 * Partially updates an active Project
 * by its identifier.
 *
 * Solamente owner y engineer pueden modificar
 * Projects pertenecientes a su empresa.
 *
 * Only owner and engineer may modify
 * Projects belonging to their company.
 */

// PATCH /api/projects/:projectId
//                  ↓
// authenticate
//                  ↓
// authorize(owner, engineer)
//                  ↓
// validateBody(updateProjectSchema)
//                  ↓
// updateProjectController
//                  ↓
// updateProject()
//                  ↓
// HTTP 200

projectRouter.patch(
  "/:projectId",

  /*
   * Verifica el Access Token
   * y crea request.auth.
   *
   * Verifies the Access Token
   * and creates request.auth.
   */
  authenticate,

  /*
   * Permite modificar Projects únicamente
   * a owner y engineer.
   *
   * Allows only owner and engineer
   * to modify Projects.
   */
  authorize(
    USER_ROLES.OWNER,
    USER_ROLES.ENGINEER,
  ),

  /*
   * Valida y transforma:
   *
   * Validates and transforms:
   *
   * - name;
   * - geographicReferenceSystem.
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
   * - sistemas geográficos incompletos.
   * - incomplete geographic reference systems.
   */
  validateBody(
    updateProjectSchema,
  ),

  /*
   * projectId procede de request.params.
   * companyId y userId proceden de request.auth.
   *
   * projectId comes from request.params.
   * companyId and userId come from request.auth.
   */
  updateProjectController,
);

/*
 * Crea un nuevo Project con su sistema
 * de referencia geográfica.
 *
 * Creates a new Project with its
 * geographic reference system.
 *
 * Los roles owner y engineer pueden crear
 * Projects dentro de su empresa.
 *
 * Owner and engineer roles may create
 * Projects inside their company.
 *
 * Los usuarios viewer tienen
 * acceso únicamente de lectura.
 *
 * Viewer users have
 * read-only access.
 */

// POST /api/projects
//          ↓
// authenticate
//          ↓
// authorize(owner, engineer)
//          ↓
// validateBody(createProjectSchema)
//          ↓
// createProjectController
//          ↓
// createProject()
//          ↓
// MongoDB
//          ↓
// HTTP 201

projectRouter.post(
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
   * Permite crear Projects a usuarios
   * owner y engineer.
   *
   * Allows owner and engineer users
   * to create Projects.
   */
  authorize(
    USER_ROLES.OWNER,
    USER_ROLES.ENGINEER,
  ),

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
   * - limpia name;
   * - trims name;
   *
   * - valida geodeticSystem;
   * - validates geodeticSystem;
   *
   * - valida geodeticDatum;
   * - validates geodeticDatum;
   *
   * - normaliza mapZone;
   * - normalizes mapZone;
   *
   * - rechaza campos controlados
   *   por el backend.
   *
   * - rejects backend-controlled
   *   fields.
   */
  validateBody(
    createProjectSchema,
  ),

  /*
   * companyId y createdBy se obtienen
   * exclusivamente desde request.auth.
   *
   * companyId and createdBy are obtained
   * exclusively from request.auth.
   */
  createProjectController,
);

export default projectRouter;