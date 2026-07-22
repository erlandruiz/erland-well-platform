import { describe, expect, it } from "vitest";

import {
  DIRECTIONAL_RATE_UNIT,
  LENGTH_UNIT,
  UNIT_SYSTEM,
} from "../src/constants/unitSystems.js";

import {
  createSurveyUnitSettings,
  INTERNAL_LENGTH_UNIT,
} from "../src/survey/surveyUnitSettings.js";

describe("Survey unit settings / Configuración de unidades del survey", () => {
  it("usa SI y metros como valores predeterminados / uses SI and meters as default values", () => {
    const settings = createSurveyUnitSettings();

    expect(settings).toEqual({
      input: {
        unitSystem: UNIT_SYSTEM.SI,
        lengthUnit: LENGTH_UNIT.METERS,

        directionalRateUnit:
          DIRECTIONAL_RATE_UNIT
            .DEGREES_PER_30_METERS,
      },

      internal: {
        lengthUnit: LENGTH_UNIT.METERS,
      },
    });

    expect(INTERNAL_LENGTH_UNIT).toBe(
      LENGTH_UNIT.METERS,
    );
  });

  it("configura API con pies internacionales / configures API with international feet", () => {
    const settings = createSurveyUnitSettings({
      inputUnitSystem: UNIT_SYSTEM.API,
    });

    expect(settings.input).toEqual({
      unitSystem: UNIT_SYSTEM.API,

      lengthUnit:
        LENGTH_UNIT.INTERNATIONAL_FEET,

      directionalRateUnit:
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_FEET,
    });

    expect(settings.internal.lengthUnit).toBe(
      LENGTH_UNIT.METERS,
    );
  });

  it("configura API con US Survey Feet / configures API with US Survey Feet", () => {
    const settings = createSurveyUnitSettings({
      inputUnitSystem:
        UNIT_SYSTEM.API_US_SURVEY_FEET,
    });

    expect(settings.input).toEqual({
      unitSystem:
        UNIT_SYSTEM.API_US_SURVEY_FEET,

      lengthUnit:
        LENGTH_UNIT.US_SURVEY_FEET,

      directionalRateUnit:
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_US_SURVEY_FEET,
    });

    expect(settings.internal.lengthUnit).toBe(
      LENGTH_UNIT.METERS,
    );
  });

  it("configura Mixed API con metros y tasas por 100 ft / configures Mixed API with meters and rates per 100 ft", () => {
    const settings = createSurveyUnitSettings({
      inputUnitSystem: UNIT_SYSTEM.MIXED_API,
    });

    expect(settings.input).toEqual({
      unitSystem: UNIT_SYSTEM.MIXED_API,
      lengthUnit: LENGTH_UNIT.METERS,

      directionalRateUnit:
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_FEET,
    });

    expect(settings.internal.lengthUnit).toBe(
      LENGTH_UNIT.METERS,
    );
  });

  it("permite declarar una unidad de entrada específica / allows declaring a specific input unit", () => {
    const settings = createSurveyUnitSettings({
      inputUnitSystem: UNIT_SYSTEM.SI,

      inputLengthUnit:
        LENGTH_UNIT.US_SURVEY_FEET,
    });

    expect(settings.input).toEqual({
      unitSystem: UNIT_SYSTEM.SI,

      lengthUnit:
        LENGTH_UNIT.US_SURVEY_FEET,

      directionalRateUnit:
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_30_METERS,
    });

    expect(settings.internal.lengthUnit).toBe(
      LENGTH_UNIT.METERS,
    );
  });
});