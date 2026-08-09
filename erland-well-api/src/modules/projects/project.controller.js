import {
  createProject,
  getProjectById,
  listProjects,
  updateProject,
} from "./project.service.js";

/*
 * Crea un nuevo Project utilizando
 * los datos enviados por el cliente.
 *
 * Creates a new Project using
 * the data submitted by the client.
 */
export async function createProjectController(
  request,
  response,
  next,
) {
  try {
    /*
     * name y geographicReferenceSystem
     * proceden del cuerpo previamente
     * validado de la solicitud.
     *
     * name and geographicReferenceSystem
     * come from the previously validated
     * request body.
     */
    const {
      name,
      geographicReferenceSystem,
    } = request.body;

    /*
     * companyId y createdBy proceden
     * exclusivamente del Access Token.
     *
     * companyId and createdBy come
     * exclusively from the Access Token.
     *
     * El cliente no puede decidir
     * a qué empresa pertenece el Project
     * ni qué usuario aparece como creador.
     *
     * The client cannot decide which
     * company owns the Project or which
     * user appears as its creator.
     */
    const project =
      await createProject({
        name,

        geographicReferenceSystem,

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
    return response
      .status(201)
      .json({
        status:
          "success",

        data: {
          project,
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
   * request.body.geographicReferenceSystem
   *
   *          ↓
   *
   * request.auth.companyId
   * request.auth.userId
   *
   *          ↓
   *
   * createProject()
   *
   *          ↓
   *
   * HTTP 201
   */
}

/*
 * Lista los Projects activos pertenecientes
 * a la empresa del usuario autenticado.
 *
 * Lists active Projects belonging
 * to the authenticated user's company.
 */
export async function listProjectsController(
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
     * El cliente no puede consultar Projects
     * pertenecientes a otra empresa enviando
     * un companyId manualmente.
     *
     * The client cannot query Projects
     * belonging to another company by manually
     * submitting a companyId.
     */
    const projects =
      await listProjects({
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
    return response
      .status(200)
      .json({
        status:
          "success",

        data: {
          projects,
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
   *
   *          ↓
   *
   * listProjects()
   *
   *          ↓
   *
   * Projects activos de la empresa
   *
   *          ↓
   *
   * HTTP 200
   */
}

/*
 * Recupera un Project específico perteneciente
 * a la empresa del usuario autenticado.
 *
 * Retrieves a specific Project belonging
 * to the authenticated user's company.
 */
export async function getProjectByIdController(
  request,
  response,
  next,
) {
  try {
    /*
     * projectId procede de los parámetros
     * definidos en la ruta.
     *
     * projectId comes from the parameters
     * defined in the route.
     *
     * companyId procede exclusivamente
     * del Access Token autenticado.
     *
     * companyId comes exclusively
     * from the authenticated Access Token.
     */
    const project =
      await getProjectById({
        projectId:
          request.params.projectId,

        companyId:
          request.auth.companyId,
      });

    /*
     * Devuelve el Project público
     * mediante HTTP 200.
     *
     * Returns the public Project
     * through HTTP 200.
     */
    return response
      .status(200)
      .json({
        status:
          "success",

        data: {
          project,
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
   * request.params.projectId
   * request.auth.companyId
   *
   *          ↓
   *
   * getProjectById()
   *
   *          ↓
   *
   * Project público
   *
   *          ↓
   *
   * HTTP 200
   */
}

/*
 * Actualiza parcialmente un Project activo
 * perteneciente a la empresa autenticada.
 *
 * Partially updates an active Project
 * belonging to the authenticated company.
 */
export async function updateProjectController(
  request,
  response,
  next,
) {
  try {
    /*
     * projectId procede de los parámetros
     * definidos en la ruta.
     *
     * projectId comes from the parameters
     * defined in the route.
     *
     * companyId y userId proceden exclusivamente
     * del Access Token autenticado.
     *
     * companyId and userId come exclusively
     * from the authenticated Access Token.
     */
    const project =
      await updateProject({
        projectId:
          request.params.projectId,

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
     * Devuelve el Project actualizado
     * mediante HTTP 200.
     *
     * Returns the updated Project
     * through HTTP 200.
     */
    return response
      .status(200)
      .json({
        status:
          "success",

        data: {
          project,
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
   * request.params.projectId
   * request.auth.companyId
   * request.auth.userId
   * request.body
   *
   *          ↓
   *
   * updateProject()
   *
   *          ↓
   *
   * Project actualizado
   *
   *          ↓
   *
   * HTTP 200
   */
}