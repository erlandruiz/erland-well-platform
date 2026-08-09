import mongoose from "mongoose";

import {
  describe,
  expect,
  it,
} from "vitest";

import Project from "../../src/modules/projects/project.model.js";

const {
  Types,
} = mongoose;

/*
 * Crea datos válidos utilizados
 * por las pruebas del modelo.
 *
 * Creates valid data used
 * by the model tests.
 */
function createValidProjectData(
  overrides = {},
) {
  return {
    name:
      "Talara 2026",

    companyId:
      new Types.ObjectId(),

    geographicReferenceSystem: {
      geodeticSystem:
        "Flat Earth",

      geodeticDatum:
        "WGS 1984",

      mapZone:
        "17S",
    },

    createdBy:
      new Types.ObjectId(),

    updatedBy:
      new Types.ObjectId(),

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
  return Project.schema
    .indexes()
    .find(
      ([fields]) =>
        Object.entries(
          expectedFields,
        ).every(
          (
            [
              field,
              direction,
            ],
          ) =>
            fields[field] ===
            direction,
        ),
    );
}

/*
 * Pruebas de la estructura persistente
 * de los Projects.
 *
 * Tests for the persistent structure
 * of Projects.
 */
describe(
  "Project model / Modelo Project",
  () => {
    /*
     * Comprueba el nombre del modelo
     * y de la colección.
     *
     * Checks the model
     * and collection names.
     */
    it(
      "uses the expected model and collection names / utiliza los nombres esperados del modelo y colección",
      () => {
        expect(
          Project.modelName,
        ).toBe(
          "Project",
        );

        expect(
          Project.collection.name,
        ).toBe(
          "projects",
        );
      },
    );

    /*
     * Comprueba la normalización
     * y valores predeterminados.
     *
     * Checks normalization
     * and default values.
     */
    it(
      "normalizes Project data and applies defaults / normaliza Project y aplica valores predeterminados",
      () => {
        const project =
          new Project(
            createValidProjectData({
              name:
                "  Talara 2026  ",

              geographicReferenceSystem: {
                geodeticSystem:
                  "  Flat Earth  ",

                geodeticDatum:
                  "  WGS 1984  ",

                mapZone:
                  "  17S  ",
              },
            }),
          );

        expect(
          project.name,
        ).toBe(
          "Talara 2026",
        );

        expect(
          project
            .geographicReferenceSystem
            .geodeticSystem,
        ).toBe(
          "Flat Earth",
        );

        expect(
          project
            .geographicReferenceSystem
            .geodeticDatum,
        ).toBe(
          "WGS 1984",
        );

        expect(
          project
            .geographicReferenceSystem
            .mapZone,
        ).toBe(
          "17S",
        );

        expect(
          project.schemaVersion,
        ).toBe(1);

        expect(
          project.isDeleted,
        ).toBe(false);

        expect(
          project.deletedAt,
        ).toBeNull();

        expect(
          project.deletedBy,
        ).toBeNull();
      },
    );

    /*
     * Comprueba los campos principales
     * obligatorios del Project.
     *
     * Checks the Project's main
     * required fields.
     */
    it(
      "requires Project ownership and audit fields / requiere propiedad y auditoría del Project",
      async () => {
        const project =
          new Project({
            geographicReferenceSystem: {
              geodeticSystem:
                "Flat Earth",

              geodeticDatum:
                "WGS 1984",
            },
          });

        const validationError =
          await captureValidationError(
            project,
          );

        expect(
          validationError,
        ).toBeDefined();

        expect(
          validationError.errors.name,
        ).toBeDefined();

        expect(
          validationError.errors.companyId,
        ).toBeDefined();

        expect(
          validationError.errors.createdBy,
        ).toBeDefined();

        expect(
          validationError.errors.updatedBy,
        ).toBeDefined();
      },
    );

    /*
     * Comprueba que el sistema geográfico
     * sea obligatorio.
     *
     * Checks that the geographic reference
     * system is required.
     */
    it(
      "requires a geographic reference system / requiere un sistema de referencia geográfica",
      async () => {
        const project =
          new Project(
            createValidProjectData({
              geographicReferenceSystem:
                undefined,
            }),
          );

        const validationError =
          await captureValidationError(
            project,
          );

        expect(
          validationError,
        ).toBeDefined();

        expect(
          validationError
            .errors
            .geographicReferenceSystem,
        ).toBeDefined();
      },
    );

    /*
     * Comprueba que geodeticSystem
     * y geodeticDatum sean obligatorios.
     *
     * Checks that geodeticSystem
     * and geodeticDatum are required.
     */
    it(
      "requires geodetic system and datum / requiere sistema geodésico y datum",
      async () => {
        const project =
          new Project(
            createValidProjectData({
              geographicReferenceSystem: {
                mapZone:
                  "17S",
              },
            }),
          );

        const validationError =
          await captureValidationError(
            project,
          );

        expect(
          validationError,
        ).toBeDefined();

        expect(
          validationError.errors[
            "geographicReferenceSystem.geodeticSystem"
          ],
        ).toBeDefined();

        expect(
          validationError.errors[
            "geographicReferenceSystem.geodeticDatum"
          ],
        ).toBeDefined();
      },
    );

    /*
     * Comprueba que mapZone pueda quedar
     * vacío cuando el sistema no lo requiere.
     *
     * Checks that mapZone may remain empty
     * when the system does not require it.
     */
    it(
      "allows an optional map zone / permite una zona cartográfica opcional",
      async () => {
        const project =
          new Project(
            createValidProjectData({
              geographicReferenceSystem: {
                geodeticSystem:
                  "Flat Earth",

                geodeticDatum:
                  "WGS 1984",
              },
            }),
          );

        await expect(
          project.validate(),
        ).resolves.toBeUndefined();

        expect(
          project
            .geographicReferenceSystem
            .mapZone,
        ).toBeNull();
      },
    );

    /*
     * Comprueba las restricciones
     * principales del esquema.
     *
     * Checks the main
     * schema constraints.
     */
    it(
      "defines Project field constraints / define las restricciones de los campos Project",
      () => {
        const namePath =
          Project.schema.path(
            "name",
          );

        const companyIdPath =
          Project.schema.path(
            "companyId",
          );

        const createdByPath =
          Project.schema.path(
            "createdBy",
          );

        const updatedByPath =
          Project.schema.path(
            "updatedBy",
          );

        const schemaVersionPath =
          Project.schema.path(
            "schemaVersion",
          );

        expect(
          namePath.options.minlength,
        ).toBe(2);

        expect(
          namePath.options.maxlength,
        ).toBe(120);

        expect(
          companyIdPath.options.ref,
        ).toBe(
          "Company",
        );

        expect(
          createdByPath.options.ref,
        ).toBe(
          "User",
        );

        expect(
          updatedByPath.options.ref,
        ).toBe(
          "User",
        );

        expect(
          schemaVersionPath.options
            .immutable,
        ).toBe(true);

        expect(
          schemaVersionPath.options.min,
        ).toBe(1);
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
      "uses automatic timestamps / utiliza timestamps automáticos",
      () => {
        expect(
          Project.schema.path(
            "createdAt",
          ),
        ).toBeDefined();

        expect(
          Project.schema.path(
            "updatedAt",
          ),
        ).toBeDefined();
      },
    );

    /*
     * Comprueba los índices utilizados
     * para aislamiento y consultas.
     *
     * Checks indexes used
     * for isolation and queries.
     */
    it(
      "defines Project indexes / define los índices de Project",
      () => {
        const companyListingIndex =
          findSchemaIndex({
            companyId: 1,
            isDeleted: 1,
            updatedAt: -1,
          });

        expect(
          companyListingIndex,
        ).toBeDefined();

        const companyNameIndex =
          findSchemaIndex({
            companyId: 1,
            name: 1,
            isDeleted: 1,
          });

        expect(
          companyNameIndex,
        ).toBeDefined();

        const creatorIndex =
          findSchemaIndex({
            companyId: 1,
            createdBy: 1,
            isDeleted: 1,
            updatedAt: -1,
          });

        expect(
          creatorIndex,
        ).toBeDefined();
      },
    );
  },
);