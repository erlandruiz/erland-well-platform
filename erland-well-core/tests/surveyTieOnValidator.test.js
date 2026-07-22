import { describe, expect, it } from "vitest";

import {
  createSurveyTieOn,
  TIE_ON_MODE,
} from "../src/survey/surveyTieOn.js";

import { validateSurveyTieOn } from "../src/validation/surveyTieOnValidator.js";

describe("Survey Tie-on validator / Validador del Tie-on", () => {
  it("acepta un Tie-on definido por el usuario / accepts a user-defined Tie-on", () => {
    const tieOn = createSurveyTieOn({
      mode: TIE_ON_MODE.USER_DEFINED,

      md: 1500,
      inc: 12.5,
      azi: 245.8,
      tvd: 1482.4,
      north: 125.6,
      east: -42.3,
    });

    const result = validateSurveyTieOn(tieOn);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("acepta un Tie-on desde otro survey / accepts a Tie-on from another survey", () => {
    const tieOn = createSurveyTieOn({
      mode: TIE_ON_MODE.FROM_SURVEY,

      sourceSurveyId: "survey-offset-001",
      isDefinitive: true,

      md: 3200,
      inc: 28.4,
      azi: 135.7,
      tvd: 3015.6,
      north: 420.2,
      east: 185.9,
    });

    const result = validateSurveyTieOn(tieOn);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("requiere Source Survey ID en From Survey / requires Source Survey ID in From Survey mode", () => {
    const tieOn = createSurveyTieOn({
      mode: TIE_ON_MODE.FROM_SURVEY,
      sourceSurveyId: null,
    });

    const result = validateSurveyTieOn(tieOn);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "SOURCE_SURVEY_ID_REQUIRED",
      field: "sourceSurvey.id",
      message: "Source survey ID is required for From Survey mode.",
    });
  });

  it("detecta MD, INC y AZI inválidos / detects invalid MD, INC, and AZI", () => {
    const tieOn = createSurveyTieOn({
      mode: TIE_ON_MODE.USER_DEFINED,

      md: -1,
      inc: 181,
      azi: 360,
      tvd: 0,
      north: 0,
      east: 0,
    });

    const result = validateSurveyTieOn(tieOn);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "INVALID_TIE_ON_MD",
      field: "point.md",
      message: "Tie-on MD must be greater than or equal to zero.",
    });

    expect(result.errors).toContainEqual({
      code: "INVALID_TIE_ON_INCLINATION",
      field: "point.inc",
      message:
        "Tie-on inclination must be between 0 and 180 degrees.",
    });

    expect(result.errors).toContainEqual({
      code: "INVALID_TIE_ON_AZIMUTH",
      field: "point.azi",
      message:
        "Tie-on azimuth must be greater than or equal to 0 and less than 360 degrees.",
    });
  });

  it("detecta campos distintos de cero en From Surface / detects non-zero fields in From Surface mode", () => {
    const tieOn = createSurveyTieOn({
      mode: TIE_ON_MODE.FROM_SURFACE,
      inc: 2.5,
    });

    // Simula un dato incorrecto recibido externamente.
    // Simulates invalid data received from an external source.
    tieOn.point.east = 10;

    const result = validateSurveyTieOn(tieOn);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "FROM_SURFACE_FIELD_MUST_BE_ZERO",
      field: "point.east",
      message: "Tie-on east must be zero in From Surface mode.",
    });
  });
});