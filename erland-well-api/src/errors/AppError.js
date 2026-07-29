/*
 * Representa un error controlado generado
 * por la lógica de la aplicación.
 *
 * Represents a controlled error generated
 * by the application logic.
 */
export class AppError extends Error {
  constructor({
    message,
    statusCode = 500,
    code = "INTERNAL_SERVER_ERROR",
    details = null,
  }) {
    /*
     * Inicializa el mensaje de la clase Error.
     * Initializes the Error class message.
     */
    super(message);

    /*
     * Mantiene el nombre específico del error
     * para facilitar su identificación.
     *
     * Keeps the specific error name
     * to make identification easier.
     */
    this.name = "AppError";

    /*
     * Código de estado HTTP que debe devolver
     * el middleware de errores.
     *
     * HTTP status code that must be returned
     * by the error middleware.
     */
    this.statusCode = statusCode;

    /*
     * Código interno estable utilizado
     * por el frontend y las pruebas.
     *
     * Stable internal code used
     * by the frontend and tests.
     */
    this.code = code;

    /*
     * Información adicional opcional, por ejemplo,
     * errores específicos de validación.
     *
     * Optional additional information, for example,
     * specific validation errors.
     */
    this.details = details;

    /*
     * Conserva correctamente el punto donde
     * se originó el error.
     *
     * Correctly preserves the location where
     * the error originated.
     */
    Error.captureStackTrace?.(
      this,
      AppError,
    );
  }
}