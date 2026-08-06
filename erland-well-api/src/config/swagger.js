import swaggerUi from "swagger-ui-express";

import { openApiDocument } from "./openApi.js";

/*
 * Opciones visuales de Swagger UI.
 *
 * Swagger UI visual options.
 */
const swaggerUiOptions = {
  customSiteTitle:
    "Erland Well API Documentation",
};

/*
 * Middleware que sirve los archivos
 * necesarios de Swagger UI.
 *
 * Middleware that serves the files
 * required by Swagger UI.
 */
export const swaggerUiServe =
  swaggerUi.serve;

/*
 * Middleware que muestra nuestro
 * contrato OpenAPI.
 *
 * Middleware that displays our
 * OpenAPI contract.
 */
export const swaggerUiSetup =
  swaggerUi.setup(
    openApiDocument,
    swaggerUiOptions,
  );