import { readFileSync } from "node:fs";

import YAML from "yaml";

/*
 * Ruta absoluta al contrato OpenAPI.
 *
 * Absolute path to the OpenAPI contract.
 */
const openApiFileUrl = new URL("../../docs/openapi.yaml", import.meta.url);

/*
 * Lee y convierte el documento YAML
 * en un objeto JavaScript.
 *
 * Reads and converts the YAML document
 * into a JavaScript object.
 */
export const openApiDocument = YAML.parse(readFileSync(openApiFileUrl, "utf8"));
