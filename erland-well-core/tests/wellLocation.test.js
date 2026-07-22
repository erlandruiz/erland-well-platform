import { describe, expect, it } from "vitest";

import {
  createWellLocation,
  SURVEY_DATUM_TYPE,
} from "../src/well/wellLocation.js";

describe("Well location / Ubicación del pozo", () => {
  it("crea una ubicación completa del pozo / creates a complete well location", () => {
    const wellLocation = createWellLocation({
      wellheadNorthing: 9_493_025,
      wellheadEasting: 480_010,
      coordinateUnit: "m",

      groundLevelElevation: 72,
      wellheadElevation: 75,

      surveyDatumType:
        SURVEY_DATUM_TYPE.ROTARY_KELLY_BUSHING,

      surveyDatumName: "RKB",
      surveyDatumElevationAboveMsl: 82,

      elevationUnit: "m",
    });

    expect(wellLocation.wellhead).toEqual({
      mapNorthing: 9_493_025,
      mapEasting: 480_010,
      coordinateUnit: "m",
    });

    expect(wellLocation.elevations).toEqual({
      groundLevel: 72,
      wellhead: 75,

      surveyDatum: {
        type:
          SURVEY_DATUM_TYPE.ROTARY_KELLY_BUSHING,
        name: "RKB",
        elevationAboveMsl: 82,
      },

      unit: "m",
    });
  });

  it("normaliza el nombre del datum del survey / normalizes the survey datum name", () => {
    const wellLocation = createWellLocation({
      surveyDatumName: "  Rig Floor  ",
    });

    expect(
      wellLocation.elevations.surveyDatum.name,
    ).toBe("Rig Floor");

    const emptyNameLocation = createWellLocation({
      surveyDatumName: "   ",
    });

    expect(
      emptyNameLocation.elevations.surveyDatum.name,
    ).toBeNull();
  });

  it("usa valores predeterminados seguros / uses safe default values", () => {
    const wellLocation = createWellLocation();

    expect(wellLocation.wellhead).toEqual({
      mapNorthing: 0,
      mapEasting: 0,
      coordinateUnit: "m",
    });

    expect(wellLocation.elevations).toEqual({
      groundLevel: null,
      wellhead: null,

      surveyDatum: {
        type: SURVEY_DATUM_TYPE.WELLHEAD,
        name: "Wellhead",
        elevationAboveMsl: 0,
      },

      unit: "ft",
    });
  });
});