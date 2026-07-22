import { describe, expect, it } from "vitest";

import { processGeoreferencedSurveyDataset } from "../src/coordinates/georeferencedSurveyDatasetProcessor.js";

import { createGeographicReference } from "../src/project/geographicReference.js";

import { createSurveyConfiguration } from "../src/survey/surveyConfiguration.js";

import { createSurveyDataset } from "../src/survey/surveyDataset.js";

import { createSurveyProperties } from "../src/survey/surveyProperties.js";

import { createWellLocation } from "../src/well/wellLocation.js";

import { LENGTH_UNIT, UNIT_SYSTEM } from "../src/constants/unitSystems.js";

import { createSurveyTieOn } from "../src/survey/surveyTieOn.js";

import { createSurveyUnitSettings } from "../src/survey/surveyUnitSettings.js";

/**
 * Crea un Survey Dataset válido para las pruebas.
 * Creates a valid Survey Dataset for the tests.
 */
function createValidDataset({
  id = "survey-actual-01",
  wellboreId = "wellbore-01",
  surveyTool = {
    id: "gyro-tool-01",
  },
  stations = [
    {
      md: 0,
      inc: 0,
      azi: 0,
    },
    {
      md: 100,
      inc: 5,
      azi: 90,
    },
  ],
} = {}) {
  const configuration = createSurveyConfiguration({
    general: createSurveyProperties({
      name: "Actual Survey 01",
      company: "Erland Well",
      surveyTool,
    }),
  });

  return createSurveyDataset({
    id,
    wellboreId,
    configuration,
    stations,
  });
}

describe("Georeferenced Survey Dataset processor / Procesador georreferenciado del Survey Dataset", () => {
  it("calcula coordenadas globales desde el wellhead / calculates global coordinates from the wellhead", () => {
    const dataset = createValidDataset();

    const geographicReference = createGeographicReference({
      coordinateUnit: "m",

      /*
       * Centro general del Site.
       * General Site center.
       */
      mapNorthing: 8_500_000,
      mapEasting: 500_000,
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 8_500_025,
      wellheadEasting: 500_010,
      coordinateUnit: "m",

      surveyDatumElevationAboveMsl: 120,
      elevationUnit: "m",
    });

    const result = processGeoreferencedSurveyDataset(
      dataset,
      geographicReference,
      wellLocation,
    );

    expect(result.trajectory).toHaveLength(2);

    /*
     * La primera estación comienza exactamente en el wellhead.
     * The first station starts exactly at the wellhead.
     */
    expect(result.trajectory[0]).toMatchObject({
      md: 0,
      north: 0,
      east: 0,
      tvd: 0,
      mapNorthing: 8_500_025,
      mapEasting: 500_010,
      elevationMsl: 120,
    });

    /*
     * La segunda estación conserva coordenadas locales
     * y agrega coordenadas globales.
     *
     * The second station preserves local coordinates
     * and adds global coordinates.
     */
    expect(result.trajectory[1].tvd).toBeGreaterThan(0);

    expect(result.trajectory[1].mapNorthing).toBeCloseTo(
      8_500_025 + result.trajectory[1].north,
      8,
    );

    expect(result.trajectory[1].mapEasting).toBeCloseTo(
      500_010 + result.trajectory[1].east,
      8,
    );

    expect(result.trajectory[1].elevationMsl).toBeCloseTo(
      120 - result.trajectory[1].tvd,
      8,
    );
  });

  it("permite procesar dos pozos diferentes dentro del mismo Site / processes two different wells within the same Site", () => {
    const geographicReference = createGeographicReference({
      coordinateUnit: "m",
      mapNorthing: 8_500_000,
      mapEasting: 500_000,
    });

    const firstDataset = createValidDataset({
      id: "survey-well-01",
      wellboreId: "wellbore-01",
      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
    });

    const secondDataset = createValidDataset({
      id: "survey-well-02",
      wellboreId: "wellbore-02",
      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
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
      surveyDatumElevationAboveMsl: 105,
      elevationUnit: "m",
    });

    const firstResult = processGeoreferencedSurveyDataset(
      firstDataset,
      geographicReference,
      firstWellLocation,
    );

    const secondResult = processGeoreferencedSurveyDataset(
      secondDataset,
      geographicReference,
      secondWellLocation,
    );

    expect(firstResult.trajectory[0]).toMatchObject({
      mapNorthing: 8_500_025,
      mapEasting: 500_010,
      elevationMsl: 100,
    });

    expect(secondResult.trajectory[0]).toMatchObject({
      mapNorthing: 8_499_970,
      mapEasting: 500_045,
      elevationMsl: 105,
    });
  });

  it("devuelve la referencia geográfica y la ubicación del pozo / returns the geographic reference and well location", () => {
    const dataset = createValidDataset({
      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
    });

    const geographicReference = createGeographicReference({
      coordinateUnit: "m",
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000,
      wellheadEasting: 2_000,
      coordinateUnit: "m",
      elevationUnit: "m",
    });

    const result = processGeoreferencedSurveyDataset(
      dataset,
      geographicReference,
      wellLocation,
    );

    expect(result.geographicReference).toBe(geographicReference);

    expect(result.wellLocation).toBe(wellLocation);
  });

  it("rechaza una referencia geográfica inválida / rejects an invalid geographic reference", () => {
    const dataset = createValidDataset();

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000,
      wellheadEasting: 2_000,
      coordinateUnit: "m",
    });

    expect(() =>
      processGeoreferencedSurveyDataset(dataset, {}, wellLocation),
    ).toThrow("geographicReference");
  });

  it("rechaza unidades diferentes entre el CRS y el wellhead / rejects different units between the CRS and wellhead", () => {
    const dataset = createValidDataset();

    const geographicReference = createGeographicReference({
      coordinateUnit: "m",
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000,
      wellheadEasting: 2_000,
      coordinateUnit: "ft",
    });

    expect(() =>
      processGeoreferencedSurveyDataset(
        dataset,
        geographicReference,
        wellLocation,
      ),
    ).toThrow(
      "Wellhead coordinate unit must match the geographic reference coordinate unit.",
    );
  });

  it("procesa un survey API internamente en metros y entrega coordenadas globales en pies / processes an API survey internally in meters and returns global coordinates in feet", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "API Survey 01",
        company: "Erland Well",

        surveyTool: {
          id: "gyro-tool-01",
        },
      }),

      tieOn: createSurveyTieOn({
        inc: 90,
      }),
    });

    const dataset = createSurveyDataset({
      id: "survey-api-georeferenced-01",
      wellboreId: "wellbore-api-01",
      configuration,

      unitSettings: createSurveyUnitSettings({
        inputUnitSystem: UNIT_SYSTEM.API,
      }),

      /*
       * Los datos originales están en pies.
       * Original data is expressed in feet.
       */
      stations: [
        {
          md: 0,
          inc: 90,
          azi: 0,
        },
        {
          md: 100,
          inc: 90,
          azi: 0,
        },
      ],
    });

    const geographicReference = createGeographicReference({
      coordinateUnit: LENGTH_UNIT.INTERNATIONAL_FEET,

      mapNorthing: 1_000,
      mapEasting: 2_000,
    });

    const wellLocation = createWellLocation({
      wellheadNorthing: 1_000,
      wellheadEasting: 2_000,

      coordinateUnit: LENGTH_UNIT.INTERNATIONAL_FEET,

      surveyDatumElevationAboveMsl: 500,

      elevationUnit: LENGTH_UNIT.INTERNATIONAL_FEET,
    });

    const result = processGeoreferencedSurveyDataset(
      dataset,
      geographicReference,
      wellLocation,
    );

    /*
     * La trayectoria calculada queda internamente en metros.
     * The calculated trajectory remains internally in meters.
     */
    expect(result.trajectory[1].md).toBeCloseTo(30.48, 15);

    expect(result.trajectory[1].north).toBeCloseTo(30.48, 12);

    /*
     * Para las coordenadas globales, 30.48 m
     * se convierten nuevamente a 100 ft.
     *
     * For global coordinates, 30.48 m
     * are converted back into 100 ft.
     */
    expect(result.trajectory[1].mapNorthing).toBeCloseTo(1_100, 12);

    expect(result.trajectory[1].mapEasting).toBeCloseTo(2_000, 12);

    expect(result.trajectory[1].elevationMsl).toBeCloseTo(500, 12);

    /*
     * Las estaciones originales siguen en pies.
     * Original stations remain in feet.
     */
    expect(dataset.stations[1].md).toBe(100);
  });
});
