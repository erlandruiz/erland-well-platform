import mongoose from "mongoose";

/*
 * Devuelve el estado general de la API.
 *
 * Este endpoint solamente comprueba que
 * el proceso de Express está funcionando.
 *
 * Returns the general API status.
 *
 * This endpoint only checks that
 * the Express process is running.
 */
export function getHealth(
  request,
  response,
) {
  return response.status(200).json({
    status: "ok",
    service: "erland-well-api",
    version: "0.1.0",
    timestamp: new Date().toISOString(),
  });
}

/*
 * Comprueba si la API está lista para
 * recibir solicitudes que utilizan MongoDB.
 *
 * Checks whether the API is ready to
 * receive requests that use MongoDB.
 */
export function getReadiness(
  request,
  response,
) {
  /*
   * Estados principales de Mongoose:
   *
   * Main Mongoose connection states:
   *
   * 0 → disconnected
   * 1 → connected
   * 2 → connecting
   * 3 → disconnecting
   */
  const isDatabaseConnected =
    mongoose.connection.readyState === 1;

  const statusCode =
    isDatabaseConnected ? 200 : 503;

  return response.status(statusCode).json({
    status: isDatabaseConnected
      ? "ready"
      : "not_ready",

    service: "erland-well-api",

    database: isDatabaseConnected
      ? "connected"
      : "disconnected",

    timestamp: new Date().toISOString(),
  });
}