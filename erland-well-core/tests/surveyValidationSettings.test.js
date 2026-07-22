import { describe, expect, it } from "vitest";

import { createSurveyValidationSettings } from "../src/survey/surveyValidationSettings.js";

describe("Survey validation settings / Configuración de validación del survey", () => {
  it("crea una configuración predeterminada segura / creates safe default settings", () => {
    const settings = createSurveyValidationSettings();

    expect(settings.sequence).toEqual({
      requireStrictMdIncrease: true,
      requireStrictDateTimeIncrease: true,
      allowDuplicateMd: false,
    });

    expect(settings.ranges).toEqual({
      minimumInclination: 0,
      maximumInclination: 180,
      normalizeAzimuth: true,
    });

    expect(settings.limits).toEqual({
      maximumSurveyInterval: null,
      maximumDlsWarning: null,
    });

    expect(settings.requirements).toEqual({
      requireSurveyTool: true,
      requireTieOn: true,
      validateCoordinateSystem: true,
      validateElevationReference: true,
      validateMagneticReference: false,
    });

    expect(settings.behavior).toEqual({
      blockCalculationOnErrors: true,
      showWarnings: true,
    });
  });

  it("permite configurar límites técnicos / allows configuring technical limits", () => {
    const settings = createSurveyValidationSettings({
      minimumInclination: 0,
      maximumInclination: 120,
      maximumSurveyInterval: 100,
      maximumDlsWarning: 3,
    });

    expect(settings.ranges).toEqual({
      minimumInclination: 0,
      maximumInclination: 120,
      normalizeAzimuth: true,
    });

    expect(settings.limits).toEqual({
      maximumSurveyInterval: 100,
      maximumDlsWarning: 3,
    });
  });

  it("permite cambiar requisitos y comportamiento / allows changing requirements and behavior", () => {
    const settings = createSurveyValidationSettings({
      requireSurveyTool: false,
      requireTieOn: false,
      validateMagneticReference: true,
      blockCalculationOnErrors: false,
      showWarnings: false,
    });

    expect(settings.requirements).toEqual({
      requireSurveyTool: false,
      requireTieOn: false,
      validateCoordinateSystem: true,
      validateElevationReference: true,
      validateMagneticReference: true,
    });

    expect(settings.behavior).toEqual({
      blockCalculationOnErrors: false,
      showWarnings: false,
    });
  });
});