import {
  openApiDocument,
} from "./openApi.js";

/*
 * Versión de Swagger UI utilizada
 * actualmente por swagger-ui-express.
 *
 * Swagger UI version currently used
 * by swagger-ui-express.
 */
const SWAGGER_UI_VERSION =
  "5.32.11";

/*
 * Recursos públicos de Swagger UI.
 *
 * Public Swagger UI resources.
 */
const SWAGGER_UI_CDN_BASE_URL =
  `https://cdn.jsdelivr.net/npm/swagger-ui-dist@${SWAGGER_UI_VERSION}`;

/*
 * Serializa el contrato OpenAPI de forma
 * segura para insertarlo dentro del HTML.
 *
 * Safely serializes the OpenAPI contract
 * so it can be embedded inside the HTML.
 */
function serializeOpenApiDocument(
  document,
) {
  return JSON.stringify(
    document,
  ).replaceAll(
    "<",
    "\\u003c",
  );
}

/*
 * Genera una página Swagger UI independiente
 * que no depende de express.static().
 *
 * Generates a standalone Swagger UI page
 * that does not depend on express.static().
 */
function createSwaggerUiHtml() {
  const serializedOpenApiDocument =
    serializeOpenApiDocument(
      openApiDocument,
    );

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />

    <meta
      name="viewport"
      content="width=device-width, initial-scale=1"
    />

    <title>
      Erland Well API Documentation
    </title>

    <link
      rel="stylesheet"
      href="${SWAGGER_UI_CDN_BASE_URL}/swagger-ui.css"
    />

    <style>
      html {
        box-sizing: border-box;
        overflow-y: scroll;
      }

      *,
      *::before,
      *::after {
        box-sizing: inherit;
      }

      body {
        margin: 0;
        background: #fafafa;
      }
    </style>
  </head>

  <body>
    <div id="swagger-ui"></div>

    <script
      src="${SWAGGER_UI_CDN_BASE_URL}/swagger-ui-bundle.js"
    ></script>

    <script
      src="${SWAGGER_UI_CDN_BASE_URL}/swagger-ui-standalone-preset.js"
    ></script>

    <script>
      window.addEventListener(
        "load",
        () => {
          window.ui =
            SwaggerUIBundle({
              spec:
                ${serializedOpenApiDocument},

              dom_id:
                "#swagger-ui",

              deepLinking:
                true,

              presets: [
                SwaggerUIBundle
                  .presets
                  .apis,

                SwaggerUIStandalonePreset,
              ],

              plugins: [
                SwaggerUIBundle
                  .plugins
                  .DownloadUrl,
              ],

              layout:
                "StandaloneLayout",
            });
        },
      );
    </script>
  </body>
</html>`;
}

/*
 * Se conserva como arreglo vacío para mantener
 * compatible el registro existente en app.js:
 *
 * It remains an empty array to preserve
 * compatibility with the existing app.js:
 *
 * app.use(
 *   "/docs",
 *   ...swaggerUiServe,
 *   swaggerUiSetup,
 * );
 */
export const swaggerUiServe =
  [];

/*
 * Envía la documentación Swagger como
 * una página HTML independiente.
 *
 * Sends Swagger documentation as
 * a standalone HTML page.
 */
export function swaggerUiSetup(
  _request,
  response,
) {
  response
    .status(200)
    .type("html")
    .send(
      createSwaggerUiHtml(),
    );
}