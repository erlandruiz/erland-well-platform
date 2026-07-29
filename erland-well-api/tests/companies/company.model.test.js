import {
  describe,
  expect,
  it,
} from "vitest";

import Company from "../../src/modules/companies/company.model.js";

/*
 * Crea datos válidos utilizados
 * por las pruebas del modelo.
 *
 * Creates valid data used
 * by the model tests.
 */
function createValidCompanyData(
  overrides = {},
) {
  return {
    name:
      "Erland Well Services",

    slug:
      "erland-well-services",

    ...overrides,
  };
}

/*
 * Captura un posible error producido
 * por la validación de Mongoose.
 *
 * Captures a possible error produced
 * by Mongoose validation.
 */
async function captureValidationError(
  document,
) {
  try {
    await document.validate();

    return null;
  } catch (error) {
    return error;
  }
}

/*
 * Busca un índice mediante los campos
 * que forman su clave.
 *
 * Finds an index using the fields
 * that form its key.
 */
function findSchemaIndex(
  expectedFields,
) {
  return Company.schema
    .indexes()
    .find(
      ([fields]) =>
        Object.entries(
          expectedFields,
        ).every(
          ([field, direction]) =>
            fields[field] === direction,
        ),
    );
}

/*
 * Pruebas de la estructura persistente
 * de las empresas.
 *
 * Tests for the persistent structure
 * of companies.
 */
describe("Company model", () => {
  /*
   * Comprueba el nombre del modelo
   * y de la colección.
   *
   * Checks the model
   * and collection names.
   */
  it(
    "uses the expected model and collection names",
    () => {
      expect(
        Company.modelName,
      ).toBe("Company");

      expect(
        Company.collection.name,
      ).toBe("companies");
    },
  );

  /*
   * Comprueba la normalización
   * y los valores predeterminados.
   *
   * Checks normalization
   * and default values.
   */
  it(
    "normalizes company data and applies defaults",
    () => {
      const company =
        new Company({
          name:
            "  Erland Well Services  ",

          slug:
            "  ERLAND-WELL-SERVICES  ",
        });

      expect(
        company.name,
      ).toBe(
        "Erland Well Services",
      );

      expect(
        company.slug,
      ).toBe(
        "erland-well-services",
      );

      expect(
        company.isActive,
      ).toBe(true);

      expect(
        company.isDeleted,
      ).toBe(false);

      expect(
        company.deletedAt,
      ).toBeNull();
    },
  );

  /*
   * Comprueba que name y slug
   * sean obligatorios.
   *
   * Checks that name and slug
   * are required.
   */
  it(
    "requires a company name and slug",
    async () => {
      const company =
        new Company();

      const validationError =
        await captureValidationError(
          company,
        );

      expect(
        validationError,
      ).toBeDefined();

      expect(
        validationError.errors.name,
      ).toBeDefined();

      expect(
        validationError.errors.slug,
      ).toBeDefined();
    },
  );

  /*
   * Comprueba que un slug válido
   * sea aceptado.
   *
   * Checks that a valid slug
   * is accepted.
   */
  it(
    "accepts a valid company slug",
    async () => {
      const company =
        new Company(
          createValidCompanyData({
            slug:
              "erland-well-services-2026",
          }),
        );

      await expect(
        company.validate(),
      ).resolves.toBeUndefined();
    },
  );

  /*
   * Comprueba que formatos inválidos
   * de slug sean rechazados.
   *
   * Checks that invalid slug
   * formats are rejected.
   */
  it(
    "rejects invalid company slugs",
    async () => {
      const invalidSlugs = [
        "erland well services",
        "erland_well_services",
        "-erland-well",
        "erland-well-",
        "erland--well",
      ];

      for (
        const slug
        of invalidSlugs
      ) {
        const company =
          new Company(
            createValidCompanyData({
              slug,
            }),
          );

        const validationError =
          await captureValidationError(
            company,
          );

        expect(
          validationError,
        ).toBeDefined();

        expect(
          validationError.errors.slug,
        ).toBeDefined();
      }
    },
  );

  /*
   * Comprueba las reglas de longitud
   * definidas para name y slug.
   *
   * Checks the length rules
   * defined for name and slug.
   */
  it(
    "defines company field length limits",
    () => {
      const namePath =
        Company.schema.path(
          "name",
        );

      const slugPath =
        Company.schema.path(
          "slug",
        );

      expect(
        namePath.options.minlength,
      ).toBe(2);

      expect(
        namePath.options.maxlength,
      ).toBe(120);

      expect(
        slugPath.options.minlength,
      ).toBe(2);

      expect(
        slugPath.options.maxlength,
      ).toBe(120);
    },
  );

  /*
   * Comprueba que Mongoose gestione
   * createdAt y updatedAt.
   *
   * Checks that Mongoose manages
   * createdAt and updatedAt.
   */
  it(
    "uses automatic timestamps",
    () => {
      expect(
        Company.schema.path(
          "createdAt",
        ),
      ).toBeDefined();

      expect(
        Company.schema.path(
          "updatedAt",
        ),
      ).toBeDefined();
    },
  );

  /*
   * Comprueba los índices necesarios
   * para restricciones y consultas.
   *
   * Checks the indexes needed
   * for restrictions and queries.
   */
  it(
    "defines company indexes",
    () => {
      const slugIndex =
        findSchemaIndex({
          slug: 1,
        });

      expect(
        slugIndex,
      ).toBeDefined();

      expect(
        slugIndex[1].unique,
      ).toBe(true);

      const statusIndex =
        findSchemaIndex({
          isActive: 1,
          isDeleted: 1,
        });

      expect(
        statusIndex,
      ).toBeDefined();
    },
  );
});