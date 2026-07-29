import {
  AppError,
} from "../errors/AppError.js";

/*
 * Convierte los errores de Z/AppError.js";

/*
 * Convierte losod en una estructura
 * uniforme para la respuesta de la API.
 *
 * Converts Zod errors into a consistent structure
 * for the API response.
 */
function formatValidationIssues(
  issues,
) {
  return issues.map((issue) => ({
    /*
     * Ruta del campo que produjo el error.
     * Path of the field that produced the error.
     *
     * Ejemplo / Example:
     * email
     * location.northing
     */
    field:
      issue.path.length > 0
        ? issue.path.join(".")
        : "body",

    /*
     * Código interno proporcionado por Zod.
     * Internal code provided by Zod.
     */
    validationCode:
      issue.code,

    /*
     * Mensaje legible de validación.
     * Human-readable validation message.
     */
    message:
      issue.message,
  }));
}

/*
 * Crea un middleware encargado de validar
 * el cuerpo JSON de una solicitud.
 *
 * Creates middleware responsible for validating
 * the JSON body of a request.
 */
export function validateBody(schema) {
  /*
   * Detecta errores de programación cuando
   * no se proporciona un esquema Zod válido.
   *
   * Detects programming errors when
   * a valid Zod schema is not provided.
   */
  if (
    !schema ||
    typeof schema.safeParse !== "function"
  ) {
    throw new TypeError(
      "A valid Zod schema is required.",
    );
  }

  /*
   * Devuelve el middleware real que será
   * utilizado por las rutas de Express.
   *
   * Returns the actual middleware that will
   * be used by Express routes.
   */
  return function validateBodyMiddleware(
    request,
    response,
    next,
  ) {
    const validationResult =
      schema.safeParse(
        request.body,
      );

    /*
     * Cuando la validación falla, enviamos
     * un AppError al middleware de errores.
     *
     * When validation fails, we forward
     * an AppError to the error middleware.
     */
    if (!validationResult.success) {
      return next(
        new AppError({
          message:
            "The request body contains invalid data.",

          statusCode: 422,

          code:
            "VALIDATION_ERROR",

          details:
            formatValidationIssues(
              validationResult.error.issues,
            ),
        }),
      );
    }

    /*
     * Sustituye request.body por los datos
     * validados y normalizados por Zod.
     *
     * Replaces request.body with the data
     * validated and normalized by Zod.
     *
     * Por ejemplo, el correo ya estará
     * convertido a minúsculas.
     *
     * For example, the email will already
     * be converted to lowercase.
     */
    request.body =
      validationResult.data;

    return next();
  };
}

// El flujo será:

// Solicitud POST
//       ↓
// express.json()
//       ↓
// validateBody(loginSchema)
//       ↓
// Datos válidos
// → continúa al controlador

// Datos inválidos
// → AppError
// → errorHandler
// → 422 VALIDATION_ERROR