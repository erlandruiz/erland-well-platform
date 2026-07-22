import { describe, expect, it } from "vitest";

import {
  createSurveyProperties,
  SURVEY_TYPE,
} from "../src/survey/surveyProperties.js";

describe("Survey properties / Propiedades del survey", () => {
  it("crea las propiedades generales completas / creates complete general properties", () => {
    const surveyTool = {
      name: "MWD-LWD",
      description: "MWD-LWD Standard",
    };

    const properties = createSurveyProperties({
      name: "Survey Real 01",
      description: "Survey de trayectoria real",
      company: "Erland Energy",
      engineer: "Erland Ruiz",

      startedAt: "2026-07-16T08:00:00",
      endedAt: "2026-07-16T18:00:00",

      surveyType: SURVEY_TYPE.NORMAL,
      surveyTool,

      isLocked: true,
      defaultBlankFieldsEnabled: false,
    });

    expect(properties.details).toEqual({
      name: "Survey Real 01",
      description: "Survey de trayectoria real",
      company: "Erland Energy",
      engineer: "Erland Ruiz",
    });

    expect(properties.surveyDate).toEqual({
      startedAt: "2026-07-16T08:00:00",
      endedAt: "2026-07-16T18:00:00",
    });

    expect(properties.instrumentSelection).toEqual({
      surveyType: SURVEY_TYPE.NORMAL,
      surveyTool,
    });

    expect(properties.settings).toEqual({
      isLocked: true,
      defaultBlankFieldsEnabled: false,
    });
  });

  it("normaliza textos y convierte campos vacíos en null / trims text and converts empty fields to null", () => {
    const properties = createSurveyProperties({
      name: "  Survey Plan 01  ",
      description: "   ",
      company: "  Erland Energy  ",
      engineer: "",
      startedAt: "  2026-07-16T08:00:00  ",
      endedAt: null,
    });

    expect(properties.details).toEqual({
      name: "Survey Plan 01",
      description: null,
      company: "Erland Energy",
      engineer: null,
    });

    expect(properties.surveyDate).toEqual({
      startedAt: "2026-07-16T08:00:00",
      endedAt: null,
    });
  });

  it("usa valores predeterminados válidos / uses valid default values", () => {
    const properties = createSurveyProperties();

    expect(properties.instrumentSelection).toEqual({
      surveyType: SURVEY_TYPE.NORMAL,
      surveyTool: null,
    });

    expect(properties.settings).toEqual({
      isLocked: false,
      defaultBlankFieldsEnabled: true,
    });
  });
});