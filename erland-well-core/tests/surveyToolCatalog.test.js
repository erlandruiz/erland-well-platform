import { describe, expect, it } from "vitest";

import {
  createSurveyTool,
  GYRO_TYPE,
  SURVEY_TOOL_CATEGORY,
  SURVEY_TOOL_CONTRACTOR,
} from "../src/survey/surveyToolCatalog.js";

describe("Survey tool catalog / Catálogo de herramientas de survey", () => {
  it("crea una herramienta Gyro Hybrid completa / creates a complete Hybrid Gyro tool", () => {
    const surveyTool = createSurveyTool({
      category: SURVEY_TOOL_CATEGORY.GYRO,
      gyroType: GYRO_TYPE.HYBRID,
      contractor: SURVEY_TOOL_CONTRACTOR.OTHER,

      name: "MWD-LWD",
      description: "MWD-LWD Standard",

      errorModelId: "ISCWSA-MWD",
      errorModelRevision: "Rev 5",
    });

    expect(surveyTool).toEqual({
      category: SURVEY_TOOL_CATEGORY.GYRO,
      gyroType: GYRO_TYPE.HYBRID,
      contractor: SURVEY_TOOL_CONTRACTOR.OTHER,

      name: "MWD-LWD",
      description: "MWD-LWD Standard",

      errorModel: {
        id: "ISCWSA-MWD",
        revision: "Rev 5",
      },
    });
  });

  it("normaliza los textos ingresados / normalizes entered text values", () => {
    const surveyTool = createSurveyTool({
      name: "  Gyro Hybrid  ",
      description: "  Herramienta de prueba  ",
      errorModelId: "  ISCWSA-GYRO  ",
      errorModelRevision: "  Rev 1  ",
    });

    expect(surveyTool.name).toBe("Gyro Hybrid");
    expect(surveyTool.description).toBe("Herramienta de prueba");

    expect(surveyTool.errorModel).toEqual({
      id: "ISCWSA-GYRO",
      revision: "Rev 1",
    });
  });

  it("usa valores predeterminados seguros / uses safe default values", () => {
    const surveyTool = createSurveyTool();

    expect(surveyTool).toEqual({
      category: SURVEY_TOOL_CATEGORY.UNDEFINED,
      gyroType: null,
      contractor: null,

      name: null,
      description: null,

      errorModel: {
        id: null,
        revision: null,
      },
    });
  });
});