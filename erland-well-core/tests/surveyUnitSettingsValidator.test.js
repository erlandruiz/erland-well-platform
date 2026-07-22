import { describe, expect, it } from "vitest";

import {
  DIRECTIONAL_RATE_UNIT,
  LENGTH_UNIT,
  UNIT_SYSTEM,
} from "../src/constants/unitSystems.js";

import {
  createSurveyUnitSettings,
} from "../src/survey/surveyUnitSettings.js";

import {
  validateSurveyUnitSettings,
} from "../src/validation/surveyUnitSettingsValidator.js";

describe("Survey unit settings validator / Validador de unidades del survey", () => {
  it("acepta la configuración predeterminada / accepts the default settings", () => {
    const settings = createSurveyUnitSettings();

    const result =
      validateSurveyUnitSettings(settings);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("rechaza una configuración que no sea un objeto / rejects settings that are not an object", () => {
    const result =
      validateSurveyUnitSettings(null);

    expect(result).toEqual({
      isValid: false,

      errors: [
        {
          code: "INVALID_SURVEY_UNIT_SETTINGS",
          field: "unitSettings",
          message:
            "Survey unit settings must be an object.",
        },
      ],

      warnings: [],
    });
  });

  it("detecta secciones obligatorias faltantes / detects missing required sections", () => {
    const result =
      validateSurveyUnitSettings({});

    expect(result.isValid).toBe(false);

    expect(
      result.errors.map((error) => error.code),
    ).toEqual(
      expect.arrayContaining([
        "SURVEY_INPUT_UNITS_REQUIRED",
        "SURVEY_INTERNAL_UNITS_REQUIRED",
      ]),
    );
  });

  it("advierte cuando la unidad lineal difiere del perfil / warns when the length unit differs from the profile", () => {
    const settings = createSurveyUnitSettings({
      inputUnitSystem: UNIT_SYSTEM.SI,

      inputLengthUnit:
        LENGTH_UNIT.US_SURVEY_FEET,
    });

    const result =
      validateSurveyUnitSettings(settings);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);

    expect(result.warnings).toContainEqual({
      code:
        "INPUT_LENGTH_UNIT_DIFFERS_FROM_PROFILE",

      field: "input.lengthUnit",

      message:
        "Survey input length unit differs from the selected unit system profile.",
    });
  });

  it("advierte cuando la tasa direccional difiere del perfil / warns when the directional rate differs from the profile", () => {
    const settings = createSurveyUnitSettings({
      inputUnitSystem: UNIT_SYSTEM.SI,
    });

    /*
     * Simula una importación con tasas por 100 ft.
     * Simulates an import with rates per 100 ft.
     */
    settings.input.directionalRateUnit =
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_FEET;

    const result =
      validateSurveyUnitSettings(settings);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);

    expect(result.warnings).toContainEqual({
      code:
        "INPUT_DIRECTIONAL_RATE_DIFFERS_FROM_PROFILE",

      field: "input.directionalRateUnit",

      message:
        "Survey input directional rate unit differs from the selected unit system profile.",
    });
  });

  it("rechaza una unidad interna diferente de metros / rejects an internal unit different from meters", () => {
    const settings = createSurveyUnitSettings();

    settings.internal.lengthUnit =
      LENGTH_UNIT.INTERNATIONAL_FEET;

    const result =
      validateSurveyUnitSettings(settings);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code:
        "UNSUPPORTED_INTERNAL_LENGTH_UNIT",

      field: "internal.lengthUnit",

      message:
        "Survey internal length unit must be m.",
    });
  });
});