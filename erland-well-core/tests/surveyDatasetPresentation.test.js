import { describe, expect, it } from "vitest";

import {
  DIRECTIONAL_RATE_UNIT,
  LENGTH_UNIT,
  UNIT_SYSTEM,
} from "../src/constants/unitSystems.js";

import { createSurveyDatasetPresentation } from "../src/units/surveyDatasetPresentation.js";

import { createSurveyDataset } from "../src/survey/surveyDataset.js";

import { processSurveyDataset } from "../src/survey/surveyDatasetProcessor.js";

import { createSurveyUnitSettings } from "../src/survey/surveyUnitSettings.js";

import { createSurveyConfiguration } from "../src/survey/surveyConfiguration.js";

import { createSurveyProperties } from "../src/survey/surveyProperties.js";
/**
 * Crea un dataset procesado para las pruebas.
 * Creates a processed dataset for the tests.
 */
function createProcessedDataset({
  directionalRateUnit = DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,

  geographicReference = undefined,
  wellLocation = undefined,
} = {}) {
  return {
    id: "survey-processed-01",
    wellboreId: "wellbore-01",
    type: "actual",

    unitSettings: {
      input: {
        unitSystem: UNIT_SYSTEM.SI,
        lengthUnit: LENGTH_UNIT.METERS,
        directionalRateUnit,
      },

      internal: {
        lengthUnit: LENGTH_UNIT.METERS,
      },
    },

    geographicReference,
    wellLocation,

    trajectory: [
      {
        md: 0,
        inc: 0,
        azi: 0,

        deltaMd: 0,
        tvd: 0,
        deltaTvd: 0,

        north: 0,
        deltaNorth: 0,

        east: 0,
        deltaEast: 0,

        dls: 0,
        buildRate: null,
        turnRate: null,
      },
      {
        md: 30.48,
        inc: 5,
        azi: 90,

        deltaMd: 30.48,
        tvd: 15.24,
        deltaTvd: 15.24,

        north: 30.48,
        deltaNorth: 30.48,

        east: 15.24,
        deltaEast: 15.24,

        verticalSection: 30.48,
        closureDistance: 34.0776,

        dls: 5,
        buildRate: 5,
        turnRate: 2,
      },
    ],
  };
}

describe("Survey dataset presentation / Presentación del Survey Dataset", () => {
  it("convierte una trayectoria SI para mostrarla en API / converts an SI trajectory for API display", () => {
    const processedDataset = createProcessedDataset();

    const presentation = createSurveyDatasetPresentation(
      processedDataset,
      UNIT_SYSTEM.API,
    );

    expect(presentation.datasetId).toBe("survey-processed-01");

    expect(presentation.wellboreId).toBe("wellbore-01");

    expect(presentation.unitSystem).toBe(UNIT_SYSTEM.API);

    expect(presentation.units.linear.measuredDepth).toBe(
      LENGTH_UNIT.INTERNATIONAL_FEET,
    );

    const station = presentation.trajectory[1];

    /*
     * 30.48 m = 100 ft
     * 15.24 m = 50 ft
     */
    expect(station.md).toBeCloseTo(100, 12);
    expect(station.deltaMd).toBeCloseTo(100, 12);

    expect(station.tvd).toBeCloseTo(50, 12);
    expect(station.deltaTvd).toBeCloseTo(50, 12);

    expect(station.north).toBeCloseTo(100, 12);
    expect(station.east).toBeCloseTo(50, 12);

    /*
     * 5°/30 m = 5.08°/100 ft
     */
    expect(station.dls).toBeCloseTo(5.08, 12);

    expect(station.buildRate).toBeCloseTo(5.08, 12);

    expect(station.turnRate).toBeCloseTo(2.032, 12);

    expect(presentation.trajectory[0].buildRate).toBeNull();

    expect(presentation.trajectory[0].turnRate).toBeNull();
  });

  it("crea Mixed API con distancias métricas y tasas por 100 ft / creates Mixed API with metric distances and rates per 100 ft", () => {
    const processedDataset = createProcessedDataset();

    const presentation = createSurveyDatasetPresentation(
      processedDataset,
      UNIT_SYSTEM.MIXED_API,
    );

    const station = presentation.trajectory[1];

    /*
     * Las distancias permanecen en metros.
     * Distances remain in meters.
     */
    expect(station.md).toBe(30.48);
    expect(station.tvd).toBe(15.24);
    expect(station.north).toBe(30.48);
    expect(station.east).toBe(15.24);

    /*
     * Las tasas cambian a grados por 100 ft.
     * Rates change to degrees per 100 ft.
     */
    expect(station.dls).toBeCloseTo(5.08, 12);

    expect(station.buildRate).toBeCloseTo(5.08, 12);

    expect(presentation.units.directionalRates.doglegSeverity).toBe(
      DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,
    );
  });

  it("convierte tasas API a SI sin recalcular la trayectoria / converts API rates to SI without recalculating the trajectory", () => {
    const processedDataset = createProcessedDataset({
      directionalRateUnit: DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,
    });

    /*
     * Simula un resultado calculado como 5°/100 ft.
     * Simulates a result calculated as 5°/100 ft.
     */
    processedDataset.trajectory[1].dls = 5;
    processedDataset.trajectory[1].buildRate = 5;
    processedDataset.trajectory[1].turnRate = 2;

    const presentation = createSurveyDatasetPresentation(
      processedDataset,
      UNIT_SYSTEM.SI,
    );

    const station = presentation.trajectory[1];

    expect(station.md).toBe(30.48);

    /*
     * 5 × 30 / 30.48
     */
    expect(station.dls).toBeCloseTo(5 * (30 / 30.48), 12);

    expect(station.buildRate).toBeCloseTo(5 * (30 / 30.48), 12);

    expect(station.turnRate).toBeCloseTo(2 * (30 / 30.48), 12);
  });

  it("convierte coordenadas globales y elevaciones desde sus unidades originales / converts global coordinates and elevations from their original units", () => {
    const processedDataset = createProcessedDataset({
      geographicReference: {
        crs: {
          coordinateUnit: LENGTH_UNIT.INTERNATIONAL_FEET,
        },
      },

      wellLocation: {
        elevations: {
          unit: LENGTH_UNIT.INTERNATIONAL_FEET,
        },
      },
    });

    processedDataset.trajectory[1] = {
      ...processedDataset.trajectory[1],

      mapNorthing: 1_000,
      mapEasting: 2_000,
      elevationMsl: 500,
    };

    const presentation = createSurveyDatasetPresentation(
      processedDataset,
      UNIT_SYSTEM.SI,
    );

    const station = presentation.trajectory[1];

    expect(station.mapNorthing).toBeCloseTo(304.8, 12);

    expect(station.mapEasting).toBeCloseTo(609.6, 12);

    expect(station.elevationMsl).toBeCloseTo(152.4, 12);

    /*
     * Las coordenadas locales ya estaban en metros internos.
     * Local coordinates were already in internal meters.
     */
    expect(station.north).toBe(30.48);
    expect(station.east).toBe(15.24);
  });

  it("no modifica la trayectoria procesada original / does not mutate the original processed trajectory", () => {
    const processedDataset = createProcessedDataset();

    const originalStation = {
      ...processedDataset.trajectory[1],
    };

    const presentation = createSurveyDatasetPresentation(
      processedDataset,
      UNIT_SYSTEM.API,
    );

    expect(presentation.trajectory[1]).not.toBe(processedDataset.trajectory[1]);

    expect(processedDataset.trajectory[1]).toEqual(originalStation);

    expect(processedDataset.trajectory[1].md).toBe(30.48);

    expect(presentation.trajectory[1].md).toBeCloseTo(100, 12);
  });

  it("crea una presentación API-US Survey Feet / creates an API-US Survey Feet presentation", () => {
    const processedDataset = createProcessedDataset();

    const presentation = createSurveyDatasetPresentation(
      processedDataset,
      UNIT_SYSTEM.API_US_SURVEY_FEET,
    );

    const station = presentation.trajectory[1];

    /*
     * Un US Survey Foot equivale exactamente
     * a 1200 / 3937 metros.
     *
     * One US Survey Foot is exactly equal
     * to 1200 / 3937 meters.
     */
    const metersPerUsSurveyFoot = 1200 / 3937;

    const expectedMeasuredDepth = 30.48 / metersPerUsSurveyFoot;

    expect(station.md).toBeCloseTo(expectedMeasuredDepth, 12);

    expect(station.north).toBeCloseTo(expectedMeasuredDepth, 12);

    expect(station.tvd).toBeCloseTo(15.24 / metersPerUsSurveyFoot, 12);

    /*
     * 5°/30 m se convierte a grados
     * por 100 US Survey Feet.
     *
     * 5°/30 m is converted to degrees
     * per 100 US Survey Feet.
     */
    const expectedDirectionalRate = 5 * ((100 * metersPerUsSurveyFoot) / 30);

    expect(station.dls).toBeCloseTo(expectedDirectionalRate, 12);

    expect(station.buildRate).toBeCloseTo(expectedDirectionalRate, 12);

    expect(presentation.units.linear.measuredDepth).toBe(
      LENGTH_UNIT.US_SURVEY_FEET,
    );

    expect(presentation.units.directionalRates.doglegSeverity).toBe(
      DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_US_SURVEY_FEET,
    );
  });

  it("rechaza datasets procesados incompletos / rejects incomplete processed datasets", () => {
    expect(() => createSurveyDatasetPresentation(null, UNIT_SYSTEM.SI)).toThrow(
      "Processed survey dataset must be an object.",
    );

    expect(() => createSurveyDatasetPresentation({}, UNIT_SYSTEM.SI)).toThrow(
      "Processed survey dataset must contain a trajectory array.",
    );

    expect(() =>
      createSurveyDatasetPresentation(
        {
          trajectory: [],
          unitSettings: {
            input: {
              directionalRateUnit: DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,
            },

            internal: {
              lengthUnit: "yards",
            },
          },
        },
        UNIT_SYSTEM.SI,
      ),
    ).toThrow(
      "Processed survey dataset must contain a valid internal length unit.",
    );
  });

  it("procesa y presenta un survey API-US Survey Feet sin perder sus unidades originales / processes and presents an API-US Survey Feet survey without losing its original units", () => {
    const configuration = createSurveyConfiguration({
      general: createSurveyProperties({
        name: "API-US Survey 01",
        company: "Erland Well",

        surveyTool: {
          id: "gyro-tool-01",
        },
      }),
    });

    const dataset = createSurveyDataset({
      id: "survey-api-us-01",
      wellboreId: "wellbore-api-us-01",

      /*
       * Esta propiedad es indispensable.
       * This property is required.
       */
      configuration,

      unitSettings: createSurveyUnitSettings({
        inputUnitSystem: UNIT_SYSTEM.API_US_SURVEY_FEET,
      }),

      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
        {
          md: 100,
          inc: 5,
          azi: 0,
        },
      ],
    });

    /*
     * Confirma que el dataset recibió
     * la configuración creada arriba.
     *
     * Confirms that the dataset received
     * the configuration created above.
     */
    expect(dataset.configuration.general.details.name).toBe("API-US Survey 01");

    const processedDataset = processSurveyDataset(dataset);

    const presentation = createSurveyDatasetPresentation(
      processedDataset,
      UNIT_SYSTEM.API_US_SURVEY_FEET,
    );

    const metersPerUsSurveyFoot = 1200 / 3937;

    /*
     * El procesamiento normaliza el MD
     * de 100 US Survey Feet a metros.
     *
     * Processing normalizes the MD
     * from 100 US Survey Feet to meters.
     */
    expect(processedDataset.trajectory[1].md).toBeCloseTo(
      100 * metersPerUsSurveyFoot,
      12,
    );

    /*
     * La variación es de 5 grados durante
     * un intervalo de 100 US Survey Feet.
     *
     * The inclination changes by 5 degrees
     * over 100 US Survey Feet.
     */
    expect(processedDataset.trajectory[1].dls).toBeCloseTo(5, 12);

    expect(processedDataset.trajectory[1].buildRate).toBeCloseTo(5, 12);

    /*
     * La presentación convierte nuevamente
     * la distancia interna a US Survey Feet.
     *
     * Presentation converts the internal
     * distance back to US Survey Feet.
     */
    expect(presentation.trajectory[1].md).toBeCloseTo(100, 12);

    expect(presentation.trajectory[1].dls).toBeCloseTo(5, 12);

    expect(presentation.trajectory[1].buildRate).toBeCloseTo(5, 12);

    expect(presentation.units.linear.measuredDepth).toBe(
      LENGTH_UNIT.US_SURVEY_FEET,
    );

    expect(presentation.units.directionalRates.doglegSeverity).toBe(
      DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_US_SURVEY_FEET,
    );

    /*
     * Los datos de entrada permanecen intactos.
     * Input data remains unchanged.
     */
    expect(dataset.stations[1].md).toBe(100);
  });
});
