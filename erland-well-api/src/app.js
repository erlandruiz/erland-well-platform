import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";

import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

import { errorHandler } from "./middleware/error.middleware.js";

import { notFoundHandler } from "./middleware/notFound.middleware.js";

import healthRouter from "./modules/health/health.routes.js";

import authRouter from "./modules/auth/auth.routes.js";
import invitationRouter from "./modules/invitations/invitation.routes.js";
import projectRouter from "./modules/projects/project.routes.js";
import workspaceRouter from "./modules/workspaces/workspace.routes.js";

import { swaggerUiServe, swaggerUiSetup } from "./config/swagger.js";

/*
 * En producción y desarrollo, la aplicación
 * conecta MongoDB cuando app.js es importado.
 *
 * In production and development, the application
 * connects to MongoDB when app.js is imported.
 *
 * Esto permite que plataformas serverless como
 * Vercel inicialicen la base de datos aunque
 * utilicen app.js como punto de entrada.
 *
 * This allows serverless platforms such as
 * Vercel to initialize the database even when
 * app.js is used as the entry point.
 *
 * Durante las pruebas, cada suite controla
 * su propia conexión a MongoDB Memory Server.
 *
 * During tests, each suite controls its own
 * MongoDB Memory Server connection.
 */
if (env.nodeEnvironment !== "test") {
  await connectDatabase();
}

/*
 * Crea la aplicación principal de Express.
 * Creates the main Express application.
 */
const app = express();

/*
 * Evita que Express exponga su tecnología
 * mediante la cabecera X-Powered-By.
 *
 * Prevents Express from exposing its technology
 * through the X-Powered-By header.
 */
app.disable("x-powered-by");

/*
 * Documentación interactiva de la API.
 *
 * Interactive API documentation.
 */
app.use("/docs", ...swaggerUiServe, swaggerUiSetup);

/*
 * Agrega cabeceras HTTP de seguridad.
 * Adds HTTP security headers.
 */

app.use(helmet());

/*
 * Comprueba dinámicamente el origen
 * de cada solicitud recibida.
 *
 * Dynamically checks the origin
 * of each incoming request.
 */
function validateCorsOrigin(requestOrigin, callback) {
  /*
   * Las solicitudes sin Origin pueden provenir
   * de Supertest, Postman u otros servidores.
   *
   * Requests without an Origin may come from
   * Supertest, Postman, or other servers.
   */
  if (!requestOrigin) {
    callback(null, true);
    return;
  }

  /*
   * Autoriza únicamente el frontend configurado.
   * Authorizes only the configured frontend.
   */
  if (requestOrigin === env.clientOrigin) {
    callback(null, true);
    return;
  }

  /*
   * No agrega cabeceras CORS cuando
   * el origen no está autorizado.
   *
   * Does not add CORS headers when
   * the origin is not authorized.
   */
  callback(null, false);
}

/*
 * Configuración CORS de la API.
 * API CORS configuration.
 */
app.use(
  cors({
    origin: validateCorsOrigin,
    credentials: true,
  }),
);

/*
 * Permite que la API reciba cuerpos JSON.
 * Allows the API to receive JSON request bodies.
 */
app.use(express.json());

/*
 * Lee las cookies enviadas por el navegador
 * y las coloca en request.cookies.
 *
 * Reads cookies sent by the browser
 * and places them in request.cookies.
 */
app.use(cookieParser());

/*
 * Registra las rutas relacionadas con
 * el estado de la aplicación.
 *
 * Registers the routes related to
 * the application status.
 */
app.use(healthRouter);

/*
 * Maneja cualquier solicitud que no coincida
 * con una ruta registrada anteriormente.
 *
 * Handles any request that does not match
 * a previously registered route.
 *
 * Debe permanecer después de todas las rutas.
 * It must remain after all routes.
 */

/*
 * Rutas del módulo de autenticación.
 *
 * Authentication module routes.
 */
app.use("/api/auth", authRouter);

/*
 * Endpoints protegidos para administrar
 * invitaciones de usuarios.
 *
 * Protected endpoints for managing
 * user invitations.
 */

/*
 * Endpoints protegidos para administrar
 * invitaciones de usuarios.
 *
 * Protected endpoints for managing
 * user invitations.
 */
app.use("/api/invitations", invitationRouter);

/*
 * Endpoints protegidos para administrar
 * los Workspaces técnicos del Viewer.
 *
 * Protected endpoints for managing
 * the Viewer's technical Workspaces.
 */
app.use("/api/workspaces", workspaceRouter);

/*
 * Endpoints protegidos para administrar
 * los Projects de la empresa autenticada.
 *
 * Protected endpoints for managing
 * Projects belonging to the authenticated company.
 */
app.use("/api/projects", projectRouter);

app.use(notFoundHandler);

/*
 * Maneja los errores enviados por las rutas
 * y middlewares anteriores.
 *
 * Handles errors forwarded by previous
 * routes and middleware.
 *
 * Debe permanecer como el último middleware
 * registrado en la aplicación.
 *
 * It must remain as the last middleware
 * registered in the application.
 */
app.use(errorHandler);

/*
 * Exportamos la aplicación sin iniciar
 * el servidor HTTP.
 *
 * We export the application without starting
 * the HTTP server.
 *
 * Esta separación permite utilizar app
 * directamente en las pruebas con Supertest.
 *
 * This separation allows app to be used
 * directly in Supertest tests.
 */
export default app;
