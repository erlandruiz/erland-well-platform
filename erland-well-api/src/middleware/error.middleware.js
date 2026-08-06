/*
 * Maneja los errores que ocurren durante
 * el procesamiento de una solicitud.
 *
 * Handles errors that occur while
 * processing a request.
 *
 * Express reconoce un middleware de errores
 * porque recibe cuatro parámetros.
 *
 * Express recognizes an error middleware
 * because it receives four parameters.
 */
export function errorHandler(error, request, response, next) {
  /*
   * Evita enviar una segunda respuesta cuando
   * las cabeceras ya fueron enviadas.
   *
   * Prevents sending a second response when
   * the headers have already been sent.
   */
  if (response.headersSent) {
    return next(error);
  }

  /*
   * Utiliza el código HTTP proporcionado por
   * el error o responde con 500 por defecto.
   *
   * Uses the HTTP status code provided by
   * the error or responds with 500 by default.
   */
  const statusCode = Number.isInteger(error.statusCode)
    ? error.statusCode
    : 500;

  /*
   * En producción no debemos revelar detalles
   * internos de errores inesperados.
   *
   * In production, internal details of
   * unexpected errors must not be exposed.
   */
  const isProduction = process.env.NODE_ENV === "production";

  const message =
    statusCode === 500 && isProduction
      ? "An unexpected server error occurred."
      : (error.message ?? "An unexpected server error occurred.");

  /*
   * Registra los errores internos para facilitar
   * su diagnóstico durante el desarrollo.
   *
   * Logs internal errors to make diagnosis
   * easier during development.
   */
  if (statusCode >= 500) {
    console.error(error);
  }

  /*
   * Construye una respuesta de error uniforme.
   * Builds a consistent error response.
   */
  const errorResponse = {
    status: "error",

    code: error.code ?? "INTERNAL_SERVER_ERROR",

    message,
  };

  /*
   * Incluye detalles adicionales solamente
   * cuando el error los proporciona.
   *
   * Includes additional details only
   * when the error provides them.
   */
  if (error.details !== null && error.details !== undefined) {
    errorResponse.details = error.details;
  }

  return response.status(statusCode).json(errorResponse);
}
