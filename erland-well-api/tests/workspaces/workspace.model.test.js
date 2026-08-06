import { Types } from "mongoose";

import { describe, expect, it } from "vitest";

import Workspace from "../../src/modules/workspaces/workspace.model.js";

import {
  WORKSPACE_CORE_VERSION,
  WORKSPACE_SCHEMA_VERSION,
  WORKSPACE_TRAJECTORY_DISPLAY_MODES,
  WORKSPACE_VIEWER_UNIT_SYSTEMS,
} from "../../src/modules/workspaces/workspace.constants.js";

/*
 * Crea una estación válida reutilizable.
 *
 * Creates a reusable valid survey station.
 */
function createValidStation(overrides = {}) {
  return {
    md: 1000,

    inc: 10,

    azi: 90,

    dateTime: "2026-07-30T15:30:00",

    ...overrides,
  };
}

/*
 * Crea un estado válido del Viewer.
 *
 * Creates a valid Viewer state.
 */
function createValidViewerState(overrides = {}) {
  return {
    unitSystem: WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET,

    plannedSurveys: [
      createValidStation(),
      createValidStation({
        md: 1010,

        inc: 11,

        azi: 91,

        dateTime: "2026-07-30T15:31:00",
      }),
    ],

    actualSurveys: [
      createValidStation({
        dateTime: "2026-07-30T15:30:10",
      }),

      createValidStation({
        md: 1008,

        inc: 10.8,

        azi: 90.7,

        dateTime: "2026-07-30T15:31:10",
      }),
    ],

    verticalSectionDirection: 90,

    trajectoryDisplayMode: WORKSPACE_TRAJECTORY_DISPLAY_MODES.BOTH,

    ...overrides,
  };
}

/*
 * Crea datos válidos para un Workspace.
 *
 * Creates valid data for a Workspace.
 */
function createValidWorkspaceData(overrides = {}) {
  const userId = new Types.ObjectId();

  return {
    name: "Talara ER-102",

    companyId: new Types.ObjectId(),

    createdBy: userId,

    updatedBy: userId,

    viewerState: createValidViewerState(),

    ...overrides,
  };
}

/*
 * Ejecuta la validación y devuelve
 * el posible error de Mongoose.
 *
 * Runs validation and returns
 * the possible Mongoose error.
 */
async function captureValidationError(document) {
  try {
    await document.validate();

    return null;
  } catch (error) {
    return error;
  }
}

/*
 * Busca un índice compuesto exacto.
 *
 * Finds an exact compound index.
 */
function findExactSchemaIndex(expectedFields) {
  return Workspace.schema.indexes().find(([fields]) => {
    const actualEntries = Object.entries(fields);

    const expectedEntries = Object.entries(expectedFields);

    if (actualEntries.length !== expectedEntries.length) {
      return false;
    }

    return expectedEntries.every(
      ([field, direction]) => fields[field] === direction,
    );
  });
}

/*
 * Pruebas unitarias del modelo Workspace.
 *
 * Estas pruebas validan el esquema localmente
 * sin guardar documentos en MongoDB Atlas.
 *
 * Unit tests for the Workspace model.
 *
 * These tests validate the schema locally
 * without storing documents in MongoDB Atlas.
 */
describe("Workspace model / Modelo de Workspace", () => {
  /*
   * Comprueba los nombres del modelo
   * y de la colección.
   *
   * Checks the model
   * and collection names.
   */
  it("uses the expected model and collection names / utiliza los nombres esperados del modelo y la colección", () => {
    expect(Workspace.modelName).toBe("Workspace");

    expect(Workspace.collection.name).toBe("workspaces");
  });

  /*
   * Comprueba un Workspace válido,
   * la normalización y los defaults.
   *
   * Checks a valid Workspace,
   * normalization, and defaults.
   */
  it("validates correct data and applies default values / valida datos correctos y aplica valores predeterminados", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        name: "  Talara ER-102  ",
      }),
    );

    await expect(workspace.validate()).resolves.toBeUndefined();

    expect(workspace.name).toBe("Talara ER-102");

    expect(workspace.schemaVersion).toBe(WORKSPACE_SCHEMA_VERSION);

    expect(workspace.coreVersion).toBe(WORKSPACE_CORE_VERSION);

    expect(workspace.isDeleted).toBe(false);

    expect(workspace.deletedAt).toBeNull();

    expect(workspace.deletedBy).toBeNull();
  });

  /*
   * Comprueba los campos principales
   * obligatorios.
   *
   * Checks the main
   * required fields.
   */
  it("requires workspace identity and Viewer state / requiere la identidad del Workspace y el estado del Viewer", async () => {
    const workspace = new Workspace();

    const validationError = await captureValidationError(workspace);

    expect(validationError).toBeDefined();

    expect(validationError.errors.name).toBeDefined();

    expect(validationError.errors.companyId).toBeDefined();

    expect(validationError.errors.createdBy).toBeDefined();

    expect(validationError.errors.updatedBy).toBeDefined();

    expect(validationError.errors.viewerState).toBeDefined();
  });

  /*
   * Comprueba unidades y modo
   * de visualización válidos.
   *
   * Checks valid units
   * and display mode.
   */
  it("accepts supported Viewer options / acepta opciones compatibles del Viewer", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState: createValidViewerState({
          unitSystem: WORKSPACE_VIEWER_UNIT_SYSTEMS.METERS,

          trajectoryDisplayMode: WORKSPACE_TRAJECTORY_DISPLAY_MODES.PLANNED,
        }),
      }),
    );

    await expect(workspace.validate()).resolves.toBeUndefined();

    expect(workspace.viewerState.unitSystem).toBe(
      WORKSPACE_VIEWER_UNIT_SYSTEMS.METERS,
    );

    expect(workspace.viewerState.trajectoryDisplayMode).toBe(
      WORKSPACE_TRAJECTORY_DISPLAY_MODES.PLANNED,
    );
  });

  /*
   * Rechaza opciones desconocidas
   * del Viewer.
   *
   * Rejects unsupported
   * Viewer options.
   */
  it("rejects unsupported Viewer options / rechaza opciones no compatibles del Viewer", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState: createValidViewerState({
          unitSystem: "yards",

          trajectoryDisplayMode: "comparison",
        }),
      }),
    );

    const validationError = await captureValidationError(workspace);

    expect(validationError).toBeDefined();

    expect(validationError.errors["viewerState.unitSystem"]).toBeDefined();

    expect(
      validationError.errors["viewerState.trajectoryDisplayMode"],
    ).toBeDefined();
  });

  /*
   * Comprueba valores válidos
   * en los límites técnicos.
   *
   * Checks valid values
   * at the technical boundaries.
   */
  it("accepts valid survey boundary values / acepta valores válidos en los límites del survey", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState: createValidViewerState({
          plannedSurveys: [
            createValidStation({
              md: 0,

              inc: 0,

              azi: 0,
            }),

            createValidStation({
              md: 1,

              inc: 180,

              azi: 359.99,

              dateTime: "2026-07-30T15:30:01",
            }),
          ],
        }),
      }),
    );

    await expect(workspace.validate()).resolves.toBeUndefined();
  });

  /*
   * Rechaza MD, INC y AZI
   * fuera de sus rangos.
   *
   * Rejects MD, INC, and AZI
   * outside their ranges.
   */
  it("rejects survey values outside their allowed ranges / rechaza valores del survey fuera de sus rangos permitidos", async () => {
    const invalidCases = [
      {
        field: "md",

        value: -0.01,
      },
      {
        field: "inc",

        value: -0.01,
      },
      {
        field: "inc",

        value: 180.01,
      },
      {
        field: "azi",

        value: -0.01,
      },
      {
        field: "azi",

        value: 360,
      },
    ];

    for (const invalidCase of invalidCases) {
      const workspace = new Workspace(
        createValidWorkspaceData({
          viewerState: createValidViewerState({
            plannedSurveys: [
              createValidStation({
                [invalidCase.field]: invalidCase.value,
              }),
            ],
          }),
        }),
      );

      const validationError = await captureValidationError(workspace);

      expect(validationError).toBeDefined();

      expect(
        validationError.errors[
          `viewerState.plannedSurveys.0.${invalidCase.field}`
        ],
      ).toBeDefined();
    }
  });

  /*
   * Rechaza valores numéricos infinitos
   * en las estaciones.
   *
   * Rejects infinite numeric values
   * in survey stations.
   */
  it("rejects non-finite survey numeric values / rechaza valores numéricos no finitos del survey", async () => {
    const invalidFields = ["md", "inc", "azi"];

    for (const field of invalidFields) {
      const workspace = new Workspace(
        createValidWorkspaceData({
          viewerState: createValidViewerState({
            plannedSurveys: [
              createValidStation({
                [field]: Number.POSITIVE_INFINITY,
              }),
            ],
          }),
        }),
      );

      const validationError = await captureValidationError(workspace);

      expect(validationError).toBeDefined();

      expect(
        validationError.errors[`viewerState.plannedSurveys.0.${field}`],
      ).toBeDefined();
    }
  });
  /*
   * Planned y Actual deben tener
   * al menos una estación.
   *
   * Planned and Actual must contain
   * at least one station.
   */
  it("requires at least one station in each survey trajectory / requiere al menos una estación en cada trayectoria del survey", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState: createValidViewerState({
          plannedSurveys: [],

          actualSurveys: [],
        }),
      }),
    );

    const validationError = await captureValidationError(workspace);

    expect(validationError).toBeDefined();

    expect(validationError.errors["viewerState.plannedSurveys"]).toBeDefined();

    expect(validationError.errors["viewerState.actualSurveys"]).toBeDefined();
  });

  /*
   * Acepta Date/Time con segundos
   * y milisegundos opcionales.
   *
   * Accepts Date/Time with seconds
   * and optional milliseconds.
   */
  it("accepts seconds and optional milliseconds in Date/Time / acepta segundos y milisegundos opcionales en fecha y hora", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState: createValidViewerState({
          plannedSurveys: [
            createValidStation({
              dateTime: "2026-07-30T15:30:00.482",
            }),

            createValidStation({
              md: 1010,

              dateTime: "2026-07-30T15:30:01",
            }),
          ],
        }),
      }),
    );

    await expect(workspace.validate()).resolves.toBeUndefined();
  });

  /*
   * Rechaza formatos o fechas
   * Date/Time inválidos.
   *
   * Rejects invalid Date/Time
   * formats or calendar values.
   */
  it("rejects invalid survey Date/Time values / rechaza valores inválidos de fecha y hora del survey", async () => {
    const invalidDateTimes = [
      "2026-07-30T15:30",
      "30/07/2026 15:30:00",
      "2026-02-30T15:30:00",
      "2026-07-30T24:00:00",
      "2026-07-30T15:60:00",
      "2026-07-30T15:30:60",
      "2026-07-30T15:30:00.1234",
    ];

    for (const invalidDateTime of invalidDateTimes) {
      const workspace = new Workspace(
        createValidWorkspaceData({
          viewerState: createValidViewerState({
            plannedSurveys: [
              createValidStation({
                dateTime: invalidDateTime,
              }),
            ],
          }),
        }),
      );

      const validationError = await captureValidationError(workspace);

      expect(validationError).toBeDefined();

      expect(
        validationError.errors["viewerState.plannedSurveys.0.dateTime"],
      ).toBeDefined();
    }
  });

  /*
   * MD debe aumentar estrictamente
   * entre estaciones.
   *
   * MD must increase strictly
   * between stations.
   */
  it("requires strictly increasing MD values / requiere valores de MD estrictamente crecientes", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState: createValidViewerState({
          plannedSurveys: [
            createValidStation({
              md: 1000,
            }),

            createValidStation({
              md: 1000,

              dateTime: "2026-07-30T15:31:00",
            }),
          ],
        }),
      }),
    );

    const validationError = await captureValidationError(workspace);

    expect(validationError).toBeDefined();

    expect(validationError.errors["viewerState.plannedSurveys"]).toBeDefined();

    expect(validationError.errors["viewerState.plannedSurveys"].message).toBe(
      "Survey MD values must increase strictly between stations.",
    );
  });

  /*
   * Date/Time debe aumentar estrictamente
   * para permitir futura ROP.
   *
   * Date/Time must increase strictly
   * to support future ROP.
   */
  it("requires strictly increasing Date/Time values / requiere valores de fecha y hora estrictamente crecientes", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState: createValidViewerState({
          plannedSurveys: [
            createValidStation({
              dateTime: "2026-07-30T15:30:00",
            }),

            createValidStation({
              md: 1010,

              dateTime: "2026-07-30T15:30:00",
            }),
          ],
        }),
      }),
    );

    const validationError = await captureValidationError(workspace);

    expect(validationError).toBeDefined();

    expect(validationError.errors["viewerState.plannedSurveys"]).toBeDefined();

    expect(validationError.errors["viewerState.plannedSurveys"].message).toBe(
      "Survey Date/Time values must increase strictly between stations.",
    );
  });

  /*
   * Rechaza representaciones diferentes
   * del mismo instante.
   *
   * Rejects different representations
   * of the same instant.
   *
   * .4 equivale a .400 segundos.
   * .4 is equivalent to .400 seconds.
   */
  it("rejects equivalent Date/Time values with different millisecond formats / rechaza fechas y horas equivalentes con diferentes formatos de milisegundos", async () => {
    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState: createValidViewerState({
          plannedSurveys: [
            createValidStation({
              md: 1000,

              dateTime: "2026-07-30T15:30:00.4",
            }),

            createValidStation({
              md: 1010,

              dateTime: "2026-07-30T15:30:00.400",
            }),
          ],
        }),
      }),
    );

    const validationError = await captureValidationError(workspace);

    expect(validationError).toBeDefined();

    expect(validationError.errors["viewerState.plannedSurveys"]).toBeDefined();

    expect(validationError.errors["viewerState.plannedSurveys"].message).toBe(
      "Survey Date/Time values must increase strictly between stations.",
    );
  });
  /*
   * El modelo solo acepta direcciones
   * ya normalizadas.
   *
   * The model only accepts directions
   * that are already normalized.
   */
  it("accepts only normalized Vertical Section Direction values / acepta únicamente valores normalizados de dirección de sección vertical", async () => {
    const validDirections = [0, 90, 359.99];

    for (const direction of validDirections) {
      const workspace = new Workspace(
        createValidWorkspaceData({
          viewerState: createValidViewerState({
            verticalSectionDirection: direction,
          }),
        }),
      );

      await expect(workspace.validate()).resolves.toBeUndefined();
    }

    const invalidDirections = [-0.01, 360, 450];

    for (const direction of invalidDirections) {
      const workspace = new Workspace(
        createValidWorkspaceData({
          viewerState: createValidViewerState({
            verticalSectionDirection: direction,
          }),
        }),
      );

      const validationError = await captureValidationError(workspace);

      expect(validationError).toBeDefined();

      expect(
        validationError.errors["viewerState.verticalSectionDirection"],
      ).toBeDefined();
    }
  });

  /*
   * Los resultados calculados no forman
   * parte de la estación persistente.
   *
   * Calculated results are not part
   * of the persistent station.
   */
  it("does not persist calculated trajectory fields / no persiste campos calculados de trayectoria", () => {
    const viewerState = createValidViewerState({
      plannedSurveys: [
        createValidStation({
          tvd: 999,

          north: 12,

          east: 8,

          dls: 1.5,

          verticalSection: 14,
        }),
      ],
    });

    const workspace = new Workspace(
      createValidWorkspaceData({
        viewerState,
      }),
    );

    const station = workspace.viewerState.plannedSurveys[0];

    expect(station.tvd).toBeUndefined();

    expect(station.north).toBeUndefined();

    expect(station.east).toBeUndefined();

    expect(station.dls).toBeUndefined();

    expect(station.verticalSection).toBeUndefined();
  });

  /*
   * Comprueba las referencias
   * de empresa y usuarios.
   *
   * Checks company
   * and user references.
   */
  it("defines the expected document references / define las referencias esperadas del documento", () => {
    expect(Workspace.schema.path("companyId").options.ref).toBe("Company");

    expect(Workspace.schema.path("createdBy").options.ref).toBe("User");

    expect(Workspace.schema.path("updatedBy").options.ref).toBe("User");

    expect(Workspace.schema.path("deletedBy").options.ref).toBe("User");
  });

  /*
   * Comprueba únicamente los tres
   * índices compuestos necesarios.
   *
   * Checks only the three
   * required compound indexes.
   */
  it("defines the expected compound indexes / define los índices compuestos esperados", () => {
    const indexes = Workspace.schema.indexes();

    expect(indexes).toHaveLength(3);

    expect(
      findExactSchemaIndex({
        companyId: 1,

        isDeleted: 1,

        updatedAt: -1,
      }),
    ).toBeDefined();

    expect(
      findExactSchemaIndex({
        companyId: 1,

        createdBy: 1,

        isDeleted: 1,

        updatedAt: -1,
      }),
    ).toBeDefined();

    expect(
      findExactSchemaIndex({
        companyId: 1,

        name: 1,

        isDeleted: 1,
      }),
    ).toBeDefined();
  });
});
