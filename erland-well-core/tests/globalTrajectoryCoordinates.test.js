import { describe, expect, it } from "vitest";

import { calculateGlobalTrajectoryCoordinates } from "../src/coordinates/globalTrajectoryCoordinates.js";

import { createGeographicReference } from "../src/project/geographicReference.js";

import {
  createWellLocation,
  SURVEY_DATUM_TYPE,
} from "../src/well/wellLocation.js";
import { LENGTH_UNIT } from "../src/constants/unitSystems.js";

describe("Global trajectory coordinates / Coordenadas globales de trayectoria", () => {
  it("convierte coordenadas locales usando el wellhead como origen / converts local coordinates using the wellhead as origin", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: "m",

      /*
       * El Site Center no es el origen del pozo.
       * The Site Center is not the well origin.
       */
      mapNorthing: 8_500_000,
      mapEasting: 500_000,
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 8_500_025,
      wellheadEasting: 500_010,
      coordinateUnit: "m",

      surveyDatumType: SURVEY_DATUM_TYPE.ROTARY_KELLY_BUSHING,

      surveyDatumName: "RKB",
      surveyDatumElevationAboveMsl: 120,
      elevationUnit: "m",
    });

    const trajectory = [
      {
        md: 0,
        inc: 0,
        azi: 0,
        north: 0,
        east: 0,
        tvd: 0,
      },
      {
        md: 100,
        inc: 5,
        azi: 90,
        north: 25,
        east: -10,
        tvd: 95,
      },
    ];

    const result = calculateGlobalTrajectoryCoordinates(
      trajectory,
      geographicReference,
      wellLocation,
    );

    expect(result).toHaveLength(2);

    expect(result[0]).toMatchObject({
      md: 0,
      mapNorthing: 8_500_025,
      mapEasting: 500_010,
      elevationMsl: 120,
    });

    expect(result[1]).toMatchObject({
      md: 100,
      north: 25,
      east: -10,
      tvd: 95,
      mapNorthing: 8_500_050,
      mapEasting: 500_000,
      elevationMsl: 25,
    });
  });

  it("permite que dos pozos del mismo Site tengan coordenadas diferentes / allows two wells in the same Site to have different coordinates", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: "m",
      mapNorthing: 8_500_000,
      mapEasting: 500_000,
    });

    const firstWellLocation = createWellLocation({
      wellheadNorthing: 8_500_025,
      wellheadEasting: 500_010,
      coordinateUnit: "m",
      surveyDatumElevationAboveMsl: 100,
      elevationUnit: "m",
    });

    const secondWellLocation = createWellLocation({
      wellheadNorthing: 8_499_970,
      wellheadEasting: 500_045,
      coordinateUnit: "m",
      surveyDatumElevationAboveMsl: 100,
      elevationUnit: "m",
    });

    const trajectory = [
      {
        md: 100,
        north: 10,
        east: 20,
        tvd: 90,
      },
    ];

    const firstWellTrajectory = calculateGlobalTrajectoryCoordinates(
      trajectory,
      geographicReference,
      firstWellLocation,
    );

    const secondWellTrajectory = calculateGlobalTrajectoryCoordinates(
      trajectory,
      geographicReference,
      secondWellLocation,
    );

    expect(firstWellTrajectory[0]).toMatchObject({
      mapNorthing: 8_500_035,
      mapEasting: 500_030,
      elevationMsl: 10,
    });

    expect(secondWellTrajectory[0]).toMatchObject({
      mapNorthing: 8_499_980,
      mapEasting: 500_065,
      elevationMsl: 10,
    });
  });

  it("permite elevaciones negativas bajo MSL / allows negative elevations below MSL", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: "m",
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000,
      wellheadEasting: 2_000,
      coordinateUnit: "m",
      surveyDatumElevationAboveMsl: 50,
      elevationUnit: "m",
    });

    const trajectory = [
      {
        md: 100,
        north: 10,
        east: 20,
        tvd: 100,
      },
    ];

    const result = calculateGlobalTrajectoryCoordinates(
      trajectory,
      geographicReference,
      wellLocation,
    );

    expect(result[0]).toMatchObject({
      mapNorthing: 1_010,
      mapEasting: 2_020,
      elevationMsl: -50,
    });
  });

  it("no modifica las estaciones originales / does not mutate the original stations", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: "m",
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 10_000,
      wellheadEasting: 20_000,
      coordinateUnit: "m",
      surveyDatumElevationAboveMsl: 100,
      elevationUnit: "m",
    });

    const station = {
      md: 0,
      north: 5,
      east: 10,
      tvd: 20,
    };

    const trajectory = [station];

    const result = calculateGlobalTrajectoryCoordinates(
      trajectory,
      geographicReference,
      wellLocation,
    );

    expect(result[0]).not.toBe(station);

    expect(station).toEqual({
      md: 0,
      north: 5,
      east: 10,
      tvd: 20,
    });

    expect(station).not.toHaveProperty("mapNorthing");
    expect(station).not.toHaveProperty("mapEasting");
    expect(station).not.toHaveProperty("elevationMsl");
  });

  it("rechaza unidades de coordenadas diferentes / rejects different coordinate units", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: "m",
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000,
      wellheadEasting: 2_000,
      coordinateUnit: "ft",
    });

    const trajectory = [
      {
        md: 0,
        north: 0,
        east: 0,
        tvd: 0,
      },
    ];

    expect(() =>
      calculateGlobalTrajectoryCoordinates(
        trajectory,
        geographicReference,
        wellLocation,
      ),
    ).toThrow(
      "Wellhead coordinate unit must match the geographic reference coordinate unit.",
    );
  });

  it("rechaza estaciones sin coordenadas válidas / rejects stations without valid coordinates", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: "m",
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000,
      wellheadEasting: 2_000,
      coordinateUnit: "m",
    });

    const trajectory = [
      {
        md: 0,
        north: 0,
        east: 0,
        tvd: 0,
      },
      {
        md: 100,
        north: 5,
        east: null,
        tvd: 95,
      },
    ];

    expect(() =>
      calculateGlobalTrajectoryCoordinates(
        trajectory,
        geographicReference,
        wellLocation,
      ),
    ).toThrow(
      "Trajectory station at index 1 must contain valid North, East and TVD values.",
    );
  });
  it("convierte la trayectoria interna en metros a coordenadas y elevaciones en pies / converts the internal metric trajectory into feet coordinates and elevations", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: LENGTH_UNIT.INTERNATIONAL_FEET,
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000,
      wellheadEasting: 2_000,

      coordinateUnit: LENGTH_UNIT.INTERNATIONAL_FEET,

      surveyDatumElevationAboveMsl: 500,

      elevationUnit: LENGTH_UNIT.INTERNATIONAL_FEET,
    });

    /*
     * La trayectoria procesada está en metros internos.
     * The processed trajectory is in internal meters.
     *
     * 30.48 m = 100 ft
     * 15.24 m = 50 ft
     * 60.96 m = 200 ft
     */
    const trajectory = [
      {
        md: 60.96,
        north: 30.48,
        east: 15.24,
        tvd: 60.96,
      },
    ];

    const result = calculateGlobalTrajectoryCoordinates(
      trajectory,
      geographicReference,
      wellLocation,
      LENGTH_UNIT.METERS,
    );

    expect(result[0].mapNorthing).toBeCloseTo(1_100, 12);

    expect(result[0].mapEasting).toBeCloseTo(2_050, 12);

    expect(result[0].elevationMsl).toBeCloseTo(300, 12);

    /*
     * Los valores locales internos se conservan en metros.
     * Internal local values remain in meters.
     */
    expect(result[0].north).toBe(30.48);
    expect(result[0].east).toBe(15.24);
    expect(result[0].tvd).toBe(60.96);
  });

  it("convierte metros internos a coordenadas US Survey Feet / converts internal meters into US Survey Feet coordinates", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: LENGTH_UNIT.US_SURVEY_FEET,
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000_000,
      wellheadEasting: 2_000_000,

      coordinateUnit: LENGTH_UNIT.US_SURVEY_FEET,

      /*
       * La referencia vertical permanece en metros.
       * The vertical reference remains in meters.
       */
      surveyDatumElevationAboveMsl: 100,
      elevationUnit: LENGTH_UNIT.METERS,
    });

    const metersPerUsSurveyFoot = 1200 / 3937;

    const trajectory = [
      {
        md: 100,
        north: 100 * metersPerUsSurveyFoot,
        east: 50 * metersPerUsSurveyFoot,
        tvd: 25,
      },
    ];

    const result = calculateGlobalTrajectoryCoordinates(
      trajectory,
      geographicReference,
      wellLocation,
      LENGTH_UNIT.METERS,
    );

    expect(result[0].mapNorthing).toBeCloseTo(1_000_100, 8);

    expect(result[0].mapEasting).toBeCloseTo(2_000_050, 8);

    expect(result[0].elevationMsl).toBeCloseTo(75, 12);
  });
});
