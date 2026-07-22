import { describe, expect, it } from "vitest";

import {
  createSurveyTool,
  GYRO_TYPE,
  SURVEY_TOOL_CATEGORY,
  SURVEY_TOOL_CONTRACTOR,
} from "../src/survey/surveyToolCatalog.js";

import { validateSurveyTool } from "../src/validation/surveyToolValidator.js";

describe("Survey tool validator / Validador de herramienta de survey", () => {
  it("acepta una herramienta Gyro válida / accepts a valid Gyro tool", () => {
    const tool = createSurveyTool({
      category: SURVEY_TOOL_CATEGORY.GYRO,
      gyroType: GYRO_TYPE.HYBRID,
      contractor: SURVEY_TOOL_CONTRACTOR.OTHER,

      name: "MWD-LWD",
      description: "MWD-LWD Standard",

      errorModelId: "ISCWSA-MWD",
      errorModelRevision: "Rev 5",
    });

    const result = validateSurveyTool(tool);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("requiere Gyro Type para una herramienta Gyro / requires Gyro Type for a Gyro tool", () => {
    const tool = createSurveyTool({
      category: SURVEY_TOOL_CATEGORY.GYRO,
      gyroType: null,
      name: "Gyro Tool",

      errorModelId: "ISCWSA-GYRO",
      errorModelRevision: "Rev 1",
    });

    const result = validateSurveyTool(tool);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "GYRO_TYPE_REQUIRED",
      field: "gyroType",
      message: "A valid Gyro type is required for Gyro tools.",
    });
  });

  it("rechaza Gyro Type en una herramienta no Gyro / rejects Gyro Type for a non-Gyro tool", () => {
    const tool = createSurveyTool({
      category: SURVEY_TOOL_CATEGORY.MAGNETIC,
      gyroType: GYRO_TYPE.HYBRID,
      name: "Magnetic MWD",

      errorModelId: "ISCWSA-MWD",
      errorModelRevision: "Rev 5",
    });

    const result = validateSurveyTool(tool);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "GYRO_TYPE_NOT_ALLOWED",
      field: "gyroType",
      message: "Gyro type is only allowed for Gyro tools.",
    });
  });

  it("requiere revisión cuando existe Error Model ID / requires a revision when an Error Model ID exists", () => {
    const tool = createSurveyTool({
      category: SURVEY_TOOL_CATEGORY.MAGNETIC,
      name: "MWD-LWD",
      errorModelId: "ISCWSA-MWD",
      errorModelRevision: null,
    });

    const result = validateSurveyTool(tool);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "ERROR_MODEL_REVISION_REQUIRED",
      field: "errorModel.revision",
      message:
        "Error model revision is required when an ID is provided.",
    });
  });

  it("genera una advertencia cuando no se selecciona Error Model / creates a warning when no Error Model is selected", () => {
    const tool = createSurveyTool({
      category: SURVEY_TOOL_CATEGORY.MAGNETIC,
      name: "MWD-LWD",
    });

    const result = validateSurveyTool(tool);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);

    expect(result.warnings).toContainEqual({
      code: "ERROR_MODEL_NOT_SELECTED",
      field: "errorModel",
      message: "An error model has not been selected.",
    });
  });
});