import mongoose from "mongoose";

import {
  describe,
  expect,
  it,
} from "vitest";

import Project from "../../src/modules/projects/project.model.js";

import {
  createPublicProject,
} from "../../src/modules/projects/project.presenter.js";

const {
  Types,
} = mongoose;

/*
 * Crea un documento Project utilizado
 * por las pruebas del presenter.
 *
 * Creates a Project document used
 * by the presenter tests.
 */
function createProjectDocument(
  overrides = {},
) {
  const createdAt =
    new Date(
      "2026-08-08T12:00:00.000Z",
    );

  const updatedAt =
    new Date(
      "2026-08-08T13:00:00.000Z",
    );

  return new Project({
    _id:
      new Types.ObjectId(),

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

    isDeleted:
      false,

    deletedAt:
      null,

    deletedBy:
      null,

    createdAt,

    updatedAt,

    ...overrides,
  });
}

/*
 * Pruebas del presenter público
 * de Project.
 *
 * Tests for the public
 * Project presenter.
 */
describe(
  "Project presenter / Presenter de Project",
  () => {
    /*
     * Comprueba que el ObjectId interno
     * se exponga públicamente como string.
     *
     * Checks that the internal ObjectId
     * is publicly exposed as a string.
     */
    it(
      "converts the Project id to string / convierte el id de Project a string",
      () => {
        const project =
          createProjectDocument();

        const publicProject =
          createPublicProject(
            project,
          );

        expect(
          publicProject.id,
        ).toBe(
          project._id.toString(),
        );

        expect(
          typeof publicProject.id,
        ).toBe(
          "string",
        );
      },
    );

    /*
     * Comprueba que companyId y los usuarios
     * de auditoría se expongan como strings.
     *
     * Checks that companyId and audit users
     * are exposed as strings.
     */
    it(
      "converts reference ObjectIds to strings / convierte referencias ObjectId a strings",
      () => {
        const project =
          createProjectDocument();

        const publicProject =
          createPublicProject(
            project,
          );

        expect(
          publicProject.companyId,
        ).toBe(
          project.companyId.toString(),
        );

        expect(
          publicProject.createdBy,
        ).toBe(
          project.createdBy.toString(),
        );

        expect(
          publicProject.updatedBy,
        ).toBe(
          project.updatedBy.toString(),
        );
      },
    );

    /*
     * Comprueba que los datos geográficos
     * sean incluidos correctamente.
     *
     * Checks that geographic data
     * is included correctly.
     */
    it(
      "exposes the geographic reference system / expone el sistema de referencia geográfica",
      () => {
        const project =
          createProjectDocument();

        const publicProject =
          createPublicProject(
            project,
          );

        expect(
          publicProject
            .geographicReferenceSystem,
        ).toEqual({
          geodeticSystem:
            "Flat Earth",

          geodeticDatum:
            "WGS 1984",

          mapZone:
            "17S",
        });
      },
    );

    /*
     * Comprueba que Map Zone pueda
     * exponerse como null.
     *
     * Checks that Map Zone may
     * be exposed as null.
     */
    it(
      "preserves a null map zone / conserva mapZone como null",
      () => {
        const project =
          createProjectDocument({
            geographicReferenceSystem: {
              geodeticSystem:
                "Flat Earth",

              geodeticDatum:
                "WGS 1984",

              mapZone:
                null,
            },
          });

        const publicProject =
          createPublicProject(
            project,
          );

        expect(
          publicProject
            .geographicReferenceSystem
            .mapZone,
        ).toBeNull();
      },
    );

    /*
     * Comprueba que schemaVersion
     * sea expuesto.
     *
     * Checks that schemaVersion
     * is exposed.
     */
    it(
      "exposes the schema version / expone la versión del schema",
      () => {
        const project =
          createProjectDocument();

        const publicProject =
          createPublicProject(
            project,
          );

        expect(
          publicProject.schemaVersion,
        ).toBe(1);
      },
    );

    /*
     * Comprueba que los timestamps
     * públicos sean conservados.
     *
     * Checks that public timestamps
     * are preserved.
     */
    it(
      "exposes creation and update timestamps / expone timestamps de creación y actualización",
      () => {
        const project =
          createProjectDocument();

        const publicProject =
          createPublicProject(
            project,
          );

        expect(
          publicProject.createdAt,
        ).toEqual(
          project.createdAt,
        );

        expect(
          publicProject.updatedAt,
        ).toEqual(
          project.updatedAt,
        );
      },
    );

    /*
     * Comprueba que los campos internos
     * de eliminación lógica no sean públicos.
     *
     * Checks that internal soft-deletion
     * fields are not public.
     */
    it(
      "does not expose soft-deletion fields / no expone campos de eliminación lógica",
      () => {
        const project =
          createProjectDocument({
            isDeleted:
              true,

            deletedAt:
              new Date(
                "2026-08-08T14:00:00.000Z",
              ),

            deletedBy:
              new Types.ObjectId(),
          });

        const publicProject =
          createPublicProject(
            project,
          );

        expect(
          publicProject,
        ).not.toHaveProperty(
          "isDeleted",
        );

        expect(
          publicProject,
        ).not.toHaveProperty(
          "deletedAt",
        );

        expect(
          publicProject,
        ).not.toHaveProperty(
          "deletedBy",
        );
      },
    );
  },
);