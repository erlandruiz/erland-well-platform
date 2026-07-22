import { describe, expect, it } from "vitest";

import { createSurveyValidationSettings } from "../src/survey/surveyValidationSettings.js";

import { validateSurveyValidationSettings } from "../src/validation/surveyValidationSettingsValidator.js";

describe("Survey validation settings validator / Validador de configuración de validación", () => {
  it("acepta una configuración válida / accepts valid settings", () => {
    const settings = createSurveyValidationSettings({
      maximumSurveyInterval: 100,
      maximumDlsWarning: 3,
    });

    const result = validateSurveyValidationSettings(settings);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("detecta secciones obligatorias faltantes / detects missing required sections", () => {
    const result = validateSurveyValidationSettings({});

    expect(result.isValid).toBe(false);

    expect(result.errors.map((error) => error.code)).toEqual(
      expect.arrayContaining([
        "VALIDATION_SEQUENCE_REQUIRED",
        "VALIDATION_RANGES_REQUIRED",
        "VALIDATION_LIMITS_REQUIRED",
        "VALIDATION_REQUIREMENTS_REQUIRED",
        "VALIDATION_BEHAVIOR_REQUIRED",
      ]),
    );
  });

  it("detecta configuraciones contradictorias de MD / detects conflicting MD settings", () => {
    const settings = createSurveyValidationSettings({
      requireStrictMdIncrease: true,
      allowDuplicateMd: true,
    });

    const result = validateSurveyValidationSettings(settings);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "CONFLICTING_MD_SEQUENCE_SETTINGS",
      field: "sequence",
      message:
        "Duplicate MD cannot be allowed when strict MD increase is required.",
    });
  });

  it("detecta un rango de inclinación inválido / detects an invalid inclination range", () => {
    const settings = createSurveyValidationSettings({
      minimumInclination: 90,
      maximumInclination: 45,
    });

    const result = validateSurveyValidationSettings(settings);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "INVALID_INCLINATION_RANGE",
      field: "ranges.maximumInclination",
      message:
        "Maximum inclination cannot be lower than minimum inclination.",
    });
  });

  it("detecta límites técnicos inválidos / detects invalid technical limits", () => {
    const settings = createSurveyValidationSettings({
      maximumSurveyInterval: 0,
      maximumDlsWarning: -1,
    });

    const result = validateSurveyValidationSettings(settings);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "INVALID_MAXIMUM_SURVEY_INTERVAL",
      field: "limits.maximumSurveyInterval",
      message:
        "Maximum survey interval must be null or a positive number.",
    });

    expect(result.errors).toContainEqual({
      code: "INVALID_MAXIMUM_DLS_WARNING",
      field: "limits.maximumDlsWarning",
      message:
        "Maximum DLS warning must be null or a positive number.",
    });
  });
});