import "dotenv/config";

import {
  pathToFileURL,
} from "node:url";

import mongoose from "mongoose";

import {
  bootstrapCompanyOwner,
} from "../src/modules/companies/companyBootstrap.service.js";

/*
 * Lee una variable de entorno obligatoria
 * y elimina sus espacios exteriores.
 *
 * Reads a required environment variable
 * and removes its surrounding whitespace.
 */
function readRequiredEnvironmentValue(
  variableName,
) {
  const value =
    process.env[variableName];

  if (
    typeof value !== "string" ||
    value.trim().length === 0
  ) {
    throw new Error(
      `Missing required environment variable: ${variableName}.`,
    );
  }

  return value.trim();
}

/*
 * Lee una variable secreta sin modificar
 * su contenido original.
 *
 * Reads a secret variable without changing
 * its original content.
 */
function readRequiredSecret(
  variableName,
) {
  const value =
    process.env[variableName];

  if (
    typeof value !== "string" ||
    value.length === 0
  ) {
    throw new Error(
      `Missing required environment variable: ${variableName}.`,
    );
  }

  return value;
}

/*
 * Obtiene y valida la configuración necesaria
 * para inicializar empresa y owner.
 *
 * Retrieves and validates the configuration
 * needed to initialize the company and owner.
 */
export function readCompanyBootstrapConfiguration() {
  return {
    mongoUri:
      readRequiredEnvironmentValue(
        "MONGODB_URI",
      ),

    mongoDatabase:
      readRequiredEnvironmentValue(
        "MONGODB_DATABASE_NAME",
      ),

    companyName:
      readRequiredEnvironmentValue(
        "BOOTSTRAP_COMPANY_NAME",
      ),

    companySlug:
      readRequiredEnvironmentValue(
        "BOOTSTRAP_COMPANY_SLUG",
      ),

    ownerName:
      readRequiredEnvironmentValue(
        "BOOTSTRAP_OWNER_NAME",
      ),

    ownerEmail:
      readRequiredEnvironmentValue(
        "BOOTSTRAP_OWNER_EMAIL",
      ),

    /*
     * La contraseña no se normaliza
     * ni se imprime en la consola.
     *
     * The password is not normalized
     * or printed to the console.
     */
    ownerPassword:
      readRequiredSecret(
        "BOOTSTRAP_OWNER_PASSWORD",
      ),
  };
}

/*
 * Conecta con MongoDB y ejecuta
 * la inicialización administrativa.
 *
 * Connects to MongoDB and executes
 * the administrative initialization.
 */
export async function runCompanyOwnerBootstrap() {
  const configuration =
    readCompanyBootstrapConfiguration();

  let databaseConnected = false;

  try {
    await mongoose.connect(
      configuration.mongoUri,
      {
        dbName:
          configuration.mongoDatabase,
      },
    );

    databaseConnected = true;

    const result =
      await bootstrapCompanyOwner({
        companyName:
          configuration.companyName,

        companySlug:
          configuration.companySlug,

        ownerName:
          configuration.ownerName,

        ownerEmail:
          configuration.ownerEmail,

        ownerPassword:
          configuration.ownerPassword,
      });

    /*
     * Solamente muestra información pública.
     * Nunca muestra password ni passwordHash.
     *
     * Only displays public information.
     * It never displays password or passwordHash.
     */
    console.log(
      "Company and owner created successfully.",
    );

    console.log(
      JSON.stringify(
        result,
        null,
        2,
      ),
    );

    return result;
  } finally {
    /*
     * Cierra la conexión aunque ocurra
     * un error durante la inicialización.
     *
     * Closes the connection even when
     * initialization produces an error.
     */
    if (databaseConnected) {
      await mongoose.disconnect();
    }
  }
}

/*
 * Comprueba que el archivo se haya ejecutado
 * directamente desde Node.
 *
 * Checks whether the file was executed
 * directly through Node.
 */
const isMainModule =
  Boolean(process.argv[1]) &&
  import.meta.url ===
    pathToFileURL(
      process.argv[1],
    ).href;

if (isMainModule) {
  runCompanyOwnerBootstrap()
    .catch((error) => {
      console.error(
        "Company owner bootstrap failed.",
      );

      if (error?.code) {
        console.error(
          `Code: ${error.code}`,
        );
      }

      console.error(
        error?.message ??
          "An unexpected error occurred.",
      );

      process.exitCode = 1;
    });
}

// Este script necesitará estas variables:

// MONGODB_URI
// MONGODB_DB
// BOOTSTRAP_COMPANY_NAME
// BOOTSTRAP_COMPANY_SLUG
// BOOTSTRAP_OWNER_NAME
// BOOTSTRAP_OWNER_EMAIL
// BOOTSTRAP_OWNER_PASSWORD

// El script realizará una sola transacción:

// Conectar a MongoDB Atlas
//         ↓
// comprobar que no exista la empresa
//         ↓
// comprobar que no exista el correo del owner
//         ↓
// crear Company
//         ↓
// crear User con rol owner
//         ↓
// asignar companyId al owner
//         ↓
// cerrar la conexión