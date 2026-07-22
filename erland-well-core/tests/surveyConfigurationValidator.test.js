import { describe, expect, it } from "vitest";

import { createSurveyAuditInformation } from "../src/survey/surveyAuditInformation.js";
import { createSurveyConfiguration } from "../src/survey/surveyConfiguration.js";
import { createSurveyProperties } from "../src/survey/surveyProperties.js";
import { createSurveyTieOn } from "../src/survey/surveyTieOn.js";
import { createSurveyValidationSettings } from "../src/survey/surveyValidationSettings.js";

import { validateSurveyConfiguration } from "../src/validation/surveyConfigurationValidator.js";

describe("Survey configuration validator / Validador de configuración del survey", () => {
  it("acepta una configuración completa válida / accepts a valid complete configuration", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "Survey Real 01",
        company: "Erland Well",
        surveyTool: {
          id: "gyro-tool-01",
        },
      }),

      tieOn: createSurveyTieOn(),

      validation: createSurveyValidationSettings(),

      auditInformation: createSurveyAuditInformation({
        createdAt: "2026-07-17T08:00:00",
        createdBy: "Erland Ruiz",
      }),
    });

    const result = validateSurveyConfiguration(configuration);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("rechaza una configuración que no sea un objeto / rejects a configuration that is not an object", () => {
    const result = validateSurveyConfiguration(null);

    expect(result).toEqual({
      isValid: false,
      errors: [
        {
          code: "INVALID_SURVEY_CONFIGURATION",
          field: "surveyConfiguration",
          message: "Survey configuration must be an object.",
        },
      ],
      warnings: [],
    });
  });

  it("agrega el prefijo General a sus errores / prefixes General errors", () => {
    const configuration = createSurveyConfiguration({
      general: {},
    });

    const result = validateSurveyConfiguration(configuration);

    expect(result.isValid).toBe(false);

    expect(
      result.errors.some((error) =>
        error.field.startsWith("general."),
      ),
    ).toBe(true);
  });

  it("combina errores de todas las secciones / combines errors from every section", () => {
    const configuration = {
      general: {},
      tieOn: {},
      validation: {},
      auditInformation: {},
    };

    const result = validateSurveyConfiguration(configuration);

    expect(result.isValid).toBe(false);

    expect(
      result.errors.some((error) =>
        error.field.startsWith("general."),
      ),
    ).toBe(true);

    expect(
      result.errors.some((error) =>
        error.field.startsWith("tieOn."),
      ),
    ).toBe(true);

    expect(
      result.errors.some((error) =>
        error.field.startsWith("validation."),
      ),
    ).toBe(true);

    expect(
      result.errors.some((error) =>
        error.field.startsWith("auditInformation."),
      ),
    ).toBe(true);
  });

  it("agrega el prefijo General a sus advertencias / prefixes General warnings", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "Survey Without Tool",
        surveyTool: null,
      }),
    });

    const result = validateSurveyConfiguration(configuration);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);

    expect(
      result.warnings.some((warning) =>
        warning.field.startsWith("general."),
      ),
    ).toBe(true);
  });
});