/*
 * Maneja las solicitudes dirigidas a rutas
 * que no existen dentro de la API.
 *
 * Handles requests sent to routes
 * that do not exist in the API.
 */
export function notFoundHandler(
  request,
  response,
) {
  return response.status(404).json({
    status: "error",
    code: "ROUTE_NOT_FOUND",
    message:
      `Route ${request.method} ` +
      `${request.originalUrl} was not found.`,
  });
}