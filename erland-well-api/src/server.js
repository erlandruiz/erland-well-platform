import app from "./app.js";

import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";

import { env } from "./config/env.js";

/*
 * Referencia al servidor HTTP activo.
 * Reference to the active HTTP server.
 */
let httpServer = null;

/*
 * Evita ejecutar el proceso de cierre
 * más de una vez.
 *
 * Prevents the shutdown process
 * from running more than once.
 */
let isShuttingDown = false;

/*
 * Inicia la API de forma controlada.
 * Starts the API in a controlled way.
 *
 * Primero conecta MongoDB y después
 * abre el servidor HTTP.
 *
 * It connects to MongoDB first and then
 * starts the HTTP server.
 */
async function startServer() {
  try {
    /*
     * La API no debe aceptar solicitudes
     * si la base de datos no está disponible.
     *
     * The API should not accept requests
     * when the database is unavailable.
     */
    await connectDatabase();

    httpServer = app.listen(
      env.port,
      () => {
        console.log(
          `Erland Well API running on http://localhost:${env.port}`,
        );
      },
    );
  } catch (error) {
    /*
     * Si MongoDB no conecta, detenemos
     * la aplicación con un código de error.
     *
     * If MongoDB cannot connect, we stop
     * the application with an error code.
     */
    console.error(
      "The API could not start:",
      error.message,
    );

    process.exit(1);
  }
}

/*
 * Cierra ordenadamente el servidor HTTP
 * y la conexión con MongoDB.
 *
 * Gracefully closes the HTTP server
 * and the MongoDB connection.
 */
async function shutdownServer(signal) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(
    `${signal} received. Closing the API...`,
  );

  /*
   * Si el servidor HTTP todavía no inició,
   * cerramos solamente MongoDB.
   *
   * If the HTTP server has not started yet,
   * we only close MongoDB.
   */
  if (!httpServer) {
    await disconnectDatabase();
    process.exit(0);
  }

  /*
   * Deja de aceptar nuevas solicitudes
   * y espera que terminen las actuales.
   *
   * Stops accepting new requests and waits
   * for current requests to finish.
   */
  httpServer.close(async (serverError) => {
    try {
      await disconnectDatabase();

      if (serverError) {
        throw serverError;
      }

      console.log(
        "Erland Well API closed correctly.",
      );

      process.exit(0);
    } catch (error) {
      console.error(
        "The API could not close correctly:",
        error.message,
      );

      process.exit(1);
    }
  });
}

/*
 * Ctrl + C desde la terminal.
 * Ctrl + C from the terminal.
 */
process.on("SIGINT", () => {
  void shutdownServer("SIGINT");
});

/*
 * Señal utilizada normalmente por servicios
 * de despliegue para detener la aplicación.
 *
 * Signal commonly used by deployment services
 * to stop the application.
 */
process.on("SIGTERM", () => {
  void shutdownServer("SIGTERM");
});

/*
 * Ejecuta la inicialización del servidor.
 * Runs the server initialization.
 */
void startServer();