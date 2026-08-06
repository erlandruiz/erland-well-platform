import { Router } from "express";

import {
  getHealth,
  getReadiness,
} from "./health.controller.js";

/*
 * Router encargado de los endpoints
 * relacionados con el estado de la API.
 *
 * Router responsible for the endpoints
 * related to the API status.
 */
const healthRouter = Router();

/*
 * Comprueba que el proceso de Express
 * se encuentra funcionando.
 *
 * Checks that the Express process
 * is running.
 */
healthRouter.get(
  "/health",
  getHealth,
);

/*
 * Comprueba que la API está lista
 * y que MongoDB está conectado.
 *
 * Checks that the API is ready
 * and MongoDB is connected.
 */
healthRouter.get(
  "/ready",
  getReadiness,
);

/*
 * Exporta el router para registrarlo
 * posteriormente en app.js.
 *
 * Exports the router so it can be
 * registered later in app.js.
 */
export default healthRouter;