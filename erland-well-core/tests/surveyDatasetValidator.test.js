import { describe, expect, it } from "vitest";

import { createSurveyConfiguration } from "../src/survey/surveyConfiguration.js";
import {
  createSurveyDataset,
  SURVEY_DATASET_TYPE,
} from "../src/survey/surveyDataset.js";
import { createSurveyProperties } from "../src/survey/surveyProperties.js";

import { validateSurveyDataset } from "../src/validation/surveyDatasetValidator.js";

import { LENGTH_UNIT, UNIT_SYSTEM } from "../src/constants/unitSystems.js";

import { createSurveyUnitSettings } from "../src/survey/surveyUnitSettings.js";

describe("Survey dataset validator / Validador del conjunto de datos del survey", () => {
  it("acepta un dataset completo válido / accepts a valid complete dataset", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "Survey Real 01",
        company: "Erland Well",
        surveyTool: {
          id: "gyro-tool-01",
        },
      }),
    });

    const dataset = createSurveyDataset({
      id: "survey-real-01",
      wellboreId: "wellbore-01",
      type: SURVEY_DATASET_TYPE.ACTUAL,
      configuration,
      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
        {
          md: 100,
          inc: 5,
          azi: 90,
        },
      ],
    });

    const result = validateSurveyDataset(dataset);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("rechaza un dataset que no sea un objeto / rejects a dataset that is not an object", () => {
    const result = validateSurveyDataset(null);

    expect(result).toEqual({
      isValid: false,
      errors: [
        {
          code: "INVALID_SURVEY_DATASET",
          field: "surveyDataset",
          message: "Survey dataset must be an object.",
        },
      ],
      warnings: [],
    });
  });

  it("detecta identificadores y tipo inválidos / detects invalid identifiers and type", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "Survey Plan 01",
        surveyTool: {
          id: "gyro-tool-01",
        },
      }),
    });

    const dataset = createSurveyDataset({
      id: null,
      wellboreId: null,
      type: "unknown",
      configuration,
      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
    });

    const result = validateSurveyDataset(dataset);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "SURVEY_DATASET_ID_REQUIRED",
      field: "id",
      message: "Survey dataset ID is required.",
    });

    expect(result.errors).toContainEqual({
      code: "SURVEY_DATASET_WELLBORE_ID_REQUIRED",
      field: "wellboreId",
      message: "Wellbore ID is required.",
    });

    expect(result.errors).toContainEqual({
      code: "INVALID_SURVEY_DATASET_TYPE",
      field: "type",
      message: "Survey dataset type is invalid.",
    });
  });

  it("agrega el prefijo Configuration a sus errores / prefixes configuration errors", () => {
    const dataset = {
      id: "survey-real-01",
      wellboreId: "wellbore-01",
      type: SURVEY_DATASET_TYPE.ACTUAL,
      configuration: {
        general: {},
        tieOn: {},
        validation: {},
        auditInformation: {},
      },
      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
    };

    const result = validateSurveyDataset(dataset);

    expect(result.isValid).toBe(false);

    expect(
      result.errors.some((error) => error.field.startsWith("configuration.")),
    ).toBe(true);
  });

  it("detecta estaciones direccionales inválidas / detects invalid directional stations", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "Survey Real 02",
        surveyTool: {
          id: "gyro-tool-02",
        },
      }),
    });

    const dataset = createSurveyDataset({
      id: "survey-real-02",
      wellboreId: "wellbore-02",
      configuration,
      stations: [
        {
          md: 100,
          inc: 5,
          azi: 90,
        },
        {
          md: 50,
          inc: 10,
          azi: 100,
        },
      ],
    });

    const result = validateSurveyDataset(dataset);

    expect(result.isValid).toBe(false);

    expect(
      result.errors.some(
        (error) =>
          error.code === "INVALID_SURVEY_DATASET_STATIONS" &&
          error.field === "stations",
      ),
    ).toBe(true);
  });

  it("detecta una unidad interna no compatible / detects an unsupported internal unit", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "Survey Invalid Internal Unit",
        surveyTool: {
          id: "gyro-tool-01",
        },
      }),
    });

    const unitSettings = createSurveyUnitSettings();

    unitSettings.internal.lengthUnit = LENGTH_UNIT.INTERNATIONAL_FEET;

    const dataset = createSurveyDataset({
      id: "survey-invalid-unit-01",
      wellboreId: "wellbore-01",
      configuration,
      unitSettings,

      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
    });

    const result = validateSurveyDataset(dataset);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "UNSUPPORTED_INTERNAL_LENGTH_UNIT",
      field: "unitSettings.internal.lengthUnit",
      message: "Survey internal length unit must be m.",
    });
  });

  it("agrega el prefijo Unit Settings a sus advertencias / prefixes Unit Settings warnings", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "Imported Survey",
        surveyTool: {
          id: "gyro-tool-01",
        },
      }),
    });

    const unitSettings = createSurveyUnitSettings({
      inputUnitSystem: UNIT_SYSTEM.SI,

      inputLengthUnit: LENGTH_UNIT.US_SURVEY_FEET,
    });

    const dataset = createSurveyDataset({
      id: "survey-imported-01",
      wellboreId: "wellbore-01",
      configuration,
      unitSettings,

      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
    });

    const result = validateSurveyDataset(dataset);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);

    expect(result.warnings).toContainEqual({
      code: "INPUT_LENGTH_UNIT_DIFFERS_FROM_PROFILE",

      field: "unitSettings.input.lengthUnit",

      message:
        "Survey input length unit differs from the selected unit system profile.",
    });
  });
});
