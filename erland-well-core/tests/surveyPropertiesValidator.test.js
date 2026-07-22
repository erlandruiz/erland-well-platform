import { describe, expect, it } from "vitest";

import {
  createSurveyProperties,
  SURVEY_TYPE,
} from "../src/survey/surveyProperties.js";

import { validateSurveyProperties } from "../src/validation/surveyPropertiesValidator.js";

describe("Survey properties validator / Validador de propiedades del survey", () => {
  it("acepta propiedades válidas / accepts valid survey properties", () => {
    const properties = createSurveyProperties({
      name: "Survey Real 01",
      description: "Survey de trayectoria real",
      company: "Erland Energy",
      engineer: "Erland Ruiz",

      startedAt: "2026-07-16T08:00:00",
      endedAt: "2026-07-16T18:00:00",

      surveyType: SURVEY_TYPE.NORMAL,

      surveyTool: {
        name: "MWD-LWD",
        description: "MWD-LWD Standard",
      },

      isLocked: false,
      defaultBlankFieldsEnabled: true,
    });

    const result = validateSurveyProperties(properties);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("detecta secciones obligatorias faltantes / detects missing required sections", () => {
    const result = validateSurveyProperties({});

    expect(result.isValid).toBe(false);

    expect(result.errors.map((error) => error.code)).toEqual(
      expect.arrayContaining([
        "SURVEY_DETAILS_REQUIRED",
        "SURVEY_DATE_REQUIRED",
        "INSTRUMENT_SELECTION_REQUIRED",
        "SURVEY_SETTINGS_REQUIRED",
      ]),
    );
  });

  it("detecta una fecha final anterior a la inicial / detects an end date earlier than the start date", () => {
    const properties = createSurveyProperties({
      name: "Survey Real 01",
      startedAt: "2026-07-16T18:00:00",
      endedAt: "2026-07-16T08:00:00",

      surveyTool: {
        name: "MWD-LWD",
      },
    });

    const result = validateSurveyProperties(properties);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "SURVEY_END_BEFORE_START",
      field: "surveyDate.endedAt",
      message:
        "Survey end date cannot be earlier than the start date.",
    });
  });

  it("detecta un formato de fecha inválido / detects an invalid date format", () => {
    const properties = createSurveyProperties({
      name: "Survey Plan 01",
      startedAt: "16/07/2026 08:00",

      surveyTool: {
        name: "Gyro Hybrid",
      },
    });

    const result = validateSurveyProperties(properties);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "INVALID_SURVEY_START_DATE",
      field: "surveyDate.startedAt",
      message:
        "Survey start date must use YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss.",
    });
  });

  it("genera una advertencia cuando no se selecciona Survey Tool / creates a warning when no Survey Tool is selected", () => {
    const properties = createSurveyProperties({
      name: "Survey Plan 01",
      surveyType: SURVEY_TYPE.NORMAL,
      surveyTool: null,
    });

    const result = validateSurveyProperties(properties);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);

    expect(result.warnings).toContainEqual({
      code: "SURVEY_TOOL_NOT_SELECTED",
      field: "instrumentSelection.surveyTool",
      message: "A survey tool has not been selected.",
    });
  });
});