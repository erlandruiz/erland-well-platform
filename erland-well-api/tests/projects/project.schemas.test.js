import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createProjectSchema,
  updateProjectSchema,
} from "../../src/modules/projects/project.schemas.js";

/*
 * Crea datos válidos utilizados
 * por las pruebas del schema.
 *
 * Creates valid data used
 * by the schema tests.
 */
function createValidProjectData(
  overrides = {},
) {
  return {
    name:
      "Talara 2026",

    geographicReferenceSystem: {
      geodeticSystem:
        "Flat Earth",

      geodeticDatum:
        "WGS 1984",

      mapZone:
        "17S",
    },

    ...overrides,
  };
}

/*
 * Pruebas de validación
 * para Project.
 *
 * Validation tests
 * for Project.
 */
describe(
  "Project schemas / Schemas de Project",
  () => {
    /*
     * Comprueba que una solicitud
     * válida pueda crear un Project.
     *
     * Checks that a valid request
     * can create a Project.
     */
    it(
      "accepts valid Project data / acepta datos válidos de Project",
      () => {
        const result =
          createProjectSchema.safeParse(
            createValidProjectData(),
          );

        expect(
          result.success,
        ).toBe(true);
      },
    );

    /*
     * Comprueba que los textos
     * sean normalizados con trim.
     *
     * Checks that text values
     * are normalized with trim.
     */
    it(
      "normalizes Project text values / normaliza los textos de Project",
      () => {
        const result =
          createProjectSchema.parse(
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
          result.name,
        ).toBe(
          "Talara 2026",
        );

        expect(
          result
            .geographicReferenceSystem
            .geodeticSystem,
        ).toBe(
          "Flat Earth",
        );

        expect(
          result
            .geographicReferenceSystem
            .geodeticDatum,
        ).toBe(
          "WGS 1984",
        );

        expect(
          result
            .geographicReferenceSystem
            .mapZone,
        ).toBe(
          "17S",
        );
      },
    );

    /*
     * Comprueba que Map Zone vacío
     * sea normalizado a null.
     *
     * Checks that an empty Map Zone
     * is normalized to null.
     */
    it(
      "normalizes an empty map zone to null / normaliza una zona cartográfica vacía a null",
      () => {
        const result =
          createProjectSchema.parse(
            createValidProjectData({
              geographicReferenceSystem: {
                geodeticSystem:
                  "Flat Earth",

                geodeticDatum:
                  "WGS 1984",

                mapZone:
                  "   ",
              },
            }),
          );

        expect(
          result
            .geographicReferenceSystem
            .mapZone,
        ).toBeNull();
      },
    );

    /*
     * Comprueba que name sea
     * obligatorio.
     *
     * Checks that name
     * is required.
     */
    it(
      "requires a Project name / requiere un nombre de Project",
      () => {
        const result =
          createProjectSchema.safeParse({
            geographicReferenceSystem: {
              geodeticSystem:
                "Flat Earth",

              geodeticDatum:
                "WGS 1984",
            },
          });

        expect(
          result.success,
        ).toBe(false);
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
      () => {
        const result =
          createProjectSchema.safeParse({
            name:
              "Talara 2026",
          });

        expect(
          result.success,
        ).toBe(false);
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
      () => {
        const result =
          createProjectSchema.safeParse(
            createValidProjectData({
              geographicReferenceSystem: {
                mapZone:
                  "17S",
              },
            }),
          );

        expect(
          result.success,
        ).toBe(false);
      },
    );

    /*
     * Comprueba que el cliente no pueda
     * controlar companyId ni auditoría.
     *
     * Checks that the client cannot control
     * companyId or audit fields.
     */
    it(
      "rejects backend-controlled fields / rechaza campos controlados por el backend",
      () => {
        const result =
          createProjectSchema.safeParse({
            ...createValidProjectData(),

            companyId:
              "507f1f77bcf86cd799439011",

            createdBy:
              "507f1f77bcf86cd799439012",

            updatedBy:
              "507f1f77bcf86cd799439013",
          });

        expect(
          result.success,
        ).toBe(false);
      },
    );

    /*
     * Comprueba que tampoco se acepten
     * propiedades geográficas desconocidas.
     *
     * Checks that unknown geographic
     * properties are also rejected.
     */
    it(
      "rejects unknown geographic fields / rechaza campos geográficos desconocidos",
      () => {
        const result =
          createProjectSchema.safeParse(
            createValidProjectData({
              geographicReferenceSystem: {
                geodeticSystem:
                  "Flat Earth",

                geodeticDatum:
                  "WGS 1984",

                mapZone:
                  "17S",

                latitude:
                  -4.57,
              },
            }),
          );

        expect(
          result.success,
        ).toBe(false);
      },
    );

    /*
     * Comprueba que PATCH permita
     * actualizar solamente el nombre.
     *
     * Checks that PATCH may update
     * only the name.
     */
    it(
      "allows a partial Project update / permite una actualización parcial de Project",
      () => {
        const result =
          updateProjectSchema.safeParse({
            name:
              "Talara 2026 Updated",
          });

        expect(
          result.success,
        ).toBe(true);
      },
    );

    /*
     * Comprueba que PATCH vacío
     * sea rechazado.
     *
     * Checks that an empty PATCH
     * is rejected.
     */
    it(
      "rejects an empty Project update / rechaza una actualización vacía de Project",
      () => {
        const result =
          updateProjectSchema.safeParse(
            {},
          );

        expect(
          result.success,
        ).toBe(false);
      },
    );

    /*
     * Comprueba que geographicReferenceSystem
     * se envíe completo durante PATCH.
     *
     * Checks that geographicReferenceSystem
     * is submitted completely during PATCH.
     */
    it(
      "requires a complete geographic reference system during update / requiere un sistema geográfico completo durante actualización",
      () => {
        const result =
          updateProjectSchema.safeParse({
            geographicReferenceSystem: {
              geodeticDatum:
                "WGS 1984",
            },
          });

        expect(
          result.success,
        ).toBe(false);
      },
    );
  },
);