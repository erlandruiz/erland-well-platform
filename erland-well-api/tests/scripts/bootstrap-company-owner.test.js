import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  readCompanyBootstrapConfiguration,
} from "../../scripts/bootstrap-company-owner.js";

/*
 * Variables utilizadas por el script
 * administrativo de inicialización.
 *
 * Variables used by the administrative
 * initialization script.
 */
const ENVIRONMENT_VARIABLE_NAMES = [
  "MONGODB_URI",
  "MONGODB_DB",
  "BOOTSTRAP_COMPANY_NAME",
  "BOOTSTRAP_COMPANY_SLUG",
  "BOOTSTRAP_OWNER_NAME",
  "BOOTSTRAP_OWNER_EMAIL",
  "BOOTSTRAP_OWNER_PASSWORD",
];

/*
 * Conserva los valores originales
 * para restaurarlos después de las pruebas.
 *
 * Preserves the original values
 * to restore them after the tests.
 */
const originalEnvironment =
  Object.fromEntries(
    ENVIRONMENT_VARIABLE_NAMES.map(
      (variableName) => [
        variableName,
        process.env[variableName],
      ],
    ),
  );

/*
 * Coloca valores seguros y ficticios
 * para cada prueba.
 *
 * Sets safe and fictional values
 * for each test.
 */
function setValidTestEnvironment() {
  process.env.MONGODB_URI =
    "  mongodb://localhost:27017  ";

  process.env.MONGODB_DB =
    "  erland-well-platform  ";

  process.env.BOOTSTRAP_COMPANY_NAME =
    "  Erland Well Services  ";

  process.env.BOOTSTRAP_COMPANY_SLUG =
    "  erland-well-services  ";

  process.env.BOOTSTRAP_OWNER_NAME =
    "  Erland Ruiz Rivera  ";

  process.env.BOOTSTRAP_OWNER_EMAIL =
    "  erland@example.com  ";

  /*
   * Los espacios permiten comprobar
   * que la contraseña no sea modificada.
   *
   * The spaces allow checking that
   * the password is not modified.
   */
  process.env.BOOTSTRAP_OWNER_PASSWORD =
    " SecurePassword#2026 ";
}

/*
 * Restaura las variables originales
 * después de cada prueba.
 *
 * Restores the original environment
 * variables after each test.
 */
function restoreOriginalEnvironment() {
  for (
    const variableName
    of ENVIRONMENT_VARIABLE_NAMES
  ) {
    const originalValue =
      originalEnvironment[
        variableName
      ];

    if (originalValue === undefined) {
      delete process.env[
        variableName
      ];
    } else {
      process.env[
        variableName
      ] = originalValue;
    }
  }
}

/*
 * Pruebas de lectura de la configuración
 * del script administrativo.
 *
 * Tests for reading the administrative
 * script configuration.
 */
describe(
  "Company owner bootstrap configuration",
  () => {
    beforeEach(() => {
      setValidTestEnvironment();
    });

    afterEach(() => {
      restoreOriginalEnvironment();
    });

    /*
     * Comprueba que los valores normales
     * sean limpiados correctamente.
     *
     * Checks that regular values
     * are correctly trimmed.
     */
    it(
      "reads and normalizes the required configuration",
      () => {
        const configuration =
          readCompanyBootstrapConfiguration();

        expect(configuration).toEqual({
          mongoUri:
            "mongodb://localhost:27017",

          mongoDatabase:
            "erland-well-platform",

          companyName:
            "Erland Well Services",

          companySlug:
            "erland-well-services",

          ownerName:
            "Erland Ruiz Rivera",

          ownerEmail:
            "erland@example.com",

          /*
           * La contraseña conserva exactamente
           * su contenido original.
           *
           * The password preserves its exact
           * original content.
           */
          ownerPassword:
            " SecurePassword#2026 ",
        });
      },
    );

    /*
     * Comprueba que una variable normal
     * obligatoria no pueda faltar.
     *
     * Checks that a required regular
     * variable cannot be missing.
     */
    it(
      "rejects a missing required configuration value",
      () => {
        delete process.env
          .BOOTSTRAP_COMPANY_NAME;

        expect(() =>
          readCompanyBootstrapConfiguration(),
        ).toThrow(
          "Missing required environment variable: BOOTSTRAP_COMPANY_NAME.",
        );
      },
    );

    /*
     * Comprueba que la contraseña
     * sea obligatoria.
     *
     * Checks that the password
     * is required.
     */
    it(
      "rejects a missing owner password",
      () => {
        delete process.env
          .BOOTSTRAP_OWNER_PASSWORD;

        expect(() =>
          readCompanyBootstrapConfiguration(),
        ).toThrow(
          "Missing required environment variable: BOOTSTRAP_OWNER_PASSWORD.",
        );
      },
    );
  },
);