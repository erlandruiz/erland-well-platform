import { describe, expect, it } from "vitest";

import {
  createSurveyTieOn,
  TIE_ON_DEPTH_REFERENCE,
  TIE_ON_MODE,
} from "../src/survey/surveyTieOn.js";

describe("Survey Tie-on / Punto Tie-on del survey", () => {
  it("crea un Tie-on definido por el usuario / creates a user-defined Tie-on", () => {
    const tieOn = createSurveyTieOn({
      mode: TIE_ON_MODE.USER_DEFINED,
      depthReference: TIE_ON_DEPTH_REFERENCE.MEAN_SEA_LEVEL,

      md: 1500,
      inc: 12.5,
      azi: 245.8,
      tvd: 1482.4,
      north: 125.6,
      east: -42.3,
    });

    expect(tieOn).toEqual({
      mode: TIE_ON_MODE.USER_DEFINED,
      depthReference: TIE_ON_DEPTH_REFERENCE.MEAN_SEA_LEVEL,

      sourceSurvey: {
        id: null,
        isDefinitive: false,
      },

      point: {
        md: 1500,
        inc: 12.5,
        azi: 245.8,
        tvd: 1482.4,
        north: 125.6,
        east: -42.3,
      },
    });
  });

  it("mantiene en cero los campos bloqueados de From Surface / keeps From Surface locked fields at zero", () => {
    const tieOn = createSurveyTieOn({
      mode: TIE_ON_MODE.FROM_SURFACE,

      md: 100,
      inc: 2.5,
      azi: 180,
      tvd: 95,
      north: 20,
      east: 10,
    });

    expect(tieOn.point).toEqual({
      md: 0,
      inc: 2.5,
      azi: 0,
      tvd: 0,
      north: 0,
      east: 0,
    });
  });

  it("crea un Tie-on desde otro survey / creates a Tie-on from another survey", () => {
    const tieOn = createSurveyTieOn({
      mode: TIE_ON_MODE.FROM_SURVEY,

      sourceSurveyId: "  survey-offset-001  ",
      isDefinitive: true,

      md: 3200,
      inc: 28.4,
      azi: 135.7,
      tvd: 3015.6,
      north: 420.2,
      east: 185.9,
    });

    expect(tieOn.sourceSurvey).toEqual({
      id: "survey-offset-001",
      isDefinitive: true,
    });

    expect(tieOn.point).toEqual({
      md: 3200,
      inc: 28.4,
      azi: 135.7,
      tvd: 3015.6,
      north: 420.2,
      east: 185.9,
    });
  });
});