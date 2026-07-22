import { describe, expect, it } from "vitest";

import { createSurveyConfiguration } from "../src/survey/surveyConfiguration.js";
import { createSurveyDataset } from "../src/survey/surveyDataset.js";
import { processSurveyDataset } from "../src/survey/surveyDatasetProcessor.js";
import { createSurveyProperties } from "../src/survey/surveyProperties.js";
import { UNIT_SYSTEM } from "../src/constants/unitSystems.js";

import { createSurveyUnitSettings } from "../src/survey/surveyUnitSettings.js";

/**
 * Crea una configuración válida para las pruebas.
 * Creates a valid configuration for the tests.
 */
function createValidConfiguration({
  surveyTool = {
    id: "gyro-tool-01",
  },
} = {}) {
  return createSurveyConfiguration({
    general: createSurveyProperties({
      name: "Survey Real 01",
      company: "Erland Well",
      surveyTool,
    }),
  });
}

describe("Survey dataset processor / Procesador del conjunto de datos del survey", () => {
  it("calcula la trayectoria usando Minimum Curvature / calculates the trajectory using Minimum Curvature", () => {
    const dataset = createSurveyDataset({
      id: "survey-real-01",
      wellboreId: "wellbore-01",
      configuration: createValidConfiguration(),
      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
          dateTime: "2026-07-17T08:00:00",
        },
        {
          md: 100,
          inc: 5,
          azi: 90,
          dateTime: "2026-07-17T08:10:00",
        },
      ],
    });

    const result = processSurveyDataset(dataset);

    expect(result.id).toBe("survey-real-01");
    expect(result.trajectory).toHaveLength(2);

    expect(result.trajectory[0]).toMatchObject({
      md: 0,
      inc: 0,
      azi: 0,
      tvd: 0,
      north: 0,
      east: 0,
      dateTime: "2026-07-17T08:00:00",
    });

    expect(result.trajectory[1].tvd).toBeGreaterThan(0);
    expect(result.trajectory[1].east).toBeGreaterThan(0);
    expect(result.trajectory[1].dls).toBeGreaterThan(0);

    expect(result.trajectory[1].dateTime).toBe("2026-07-17T08:10:00");
  });

  it("agrega el Tie-on cuando la primera estación comienza después / adds the Tie-on when the first station starts later", () => {
    const dataset = createSurveyDataset({
      id: "survey-real-02",
      wellboreId: "wellbore-02",
      configuration: createValidConfiguration(),
      stations: [
        {
          md: 100,
          inc: 5,
          azi: 90,
          dateTime: "2026-07-17T09:00:00",
        },
      ],
    });

    const result = processSurveyDataset(dataset);

    expect(result.trajectory).toHaveLength(2);

    expect(result.trajectory[0]).toMatchObject({
      md: 0,
      inc: 0,
      azi: 0,
      isTieOn: true,
    });

    expect(result.trajectory[1]).toMatchObject({
      md: 100,
      inc: 5,
      azi: 90,
      dateTime: "2026-07-17T09:00:00",
    });
  });

  it("rechaza una primera estación diferente al Tie-on en el mismo MD / rejects a first station different from the Tie-on at the same MD", () => {
    const dataset = createSurveyDataset({
      id: "survey-real-03",
      wellboreId: "wellbore-03",
      configuration: createValidConfiguration(),
      stations: [
        {
          md: 0,
          inc: 5,
          azi: 90,
        },
      ],
    });

    expect(() => processSurveyDataset(dataset)).toThrow(
      "The first survey station must match the Tie-on inclination and azimuth when both use the same MD.",
    );
  });

  it("rechaza un dataset inválido antes de calcular / rejects an invalid dataset before calculation", () => {
    const dataset = createSurveyDataset({
      id: null,
      wellboreId: "wellbore-04",
      configuration: createValidConfiguration(),
      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
    });

    expect(() => processSurveyDataset(dataset)).toThrow(
      "id: Survey dataset ID is required.",
    );
  });

  it("conserva las advertencias de validación / preserves validation warnings", () => {
    const dataset = createSurveyDataset({
      id: "survey-real-05",
      wellboreId: "wellbore-05",

      configuration: createValidConfiguration({
        surveyTool: null,
      }),

      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
      ],
    });

    const result = processSurveyDataset(dataset);

    expect(result.validationWarnings.length).toBeGreaterThan(0);

    expect(
      result.validationWarnings.some((warning) =>
        warning.field.startsWith("configuration.general."),
      ),
    ).toBe(true);
  });

  it("convierte estaciones API de pies a metros internos sin modificar los datos originales / converts API stations from feet to internal meters without mutating original data", () => {
    const originalStations = [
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
    ];

    const dataset = createSurveyDataset({
      id: "survey-api-01",
      wellboreId: "wellbore-api-01",

      configuration: createValidConfiguration(),

      unitSettings: createSurveyUnitSettings({
        inputUnitSystem: UNIT_SYSTEM.API,
      }),

      stations: originalStations,
    });

    const result = processSurveyDataset(dataset);

    /*
     * 100 ft = 30.48 m internos.
     * 100 ft = 30.48 internal meters.
     */
    expect(result.trajectory[0].md).toBe(0);

    expect(result.trajectory[1].md).toBeCloseTo(30.48, 15);

    /*
     * Un dogleg de 5° en 100 ft produce 5°/100 ft.
     * A 5° dogleg over 100 ft produces 5°/100 ft.
     */
    expect(result.trajectory[1].dls).toBeCloseTo(5, 12);

    /*
     * Las estaciones originales permanecen en pies.
     * Original stations remain in feet.
     */
    expect(dataset.stations).toBe(originalStations);

    expect(dataset.stations[1].md).toBe(100);

    expect(originalStations).toEqual([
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
    ]);
  });

  it("calcula Mixed API con metros y tasas por 100 ft / calculates Mixed API with meters and rates per 100 ft", () => {
    const stations = [
      {
        md: 0,
        inc: 0,
        azi: 0,
      },
      {
        md: 30,
        inc: 5,
        azi: 90,
      },
    ];

    const mixedApiDataset = createSurveyDataset({
      id: "survey-mixed-api-01",
      wellboreId: "wellbore-mixed-api-01",

      configuration: createValidConfiguration(),

      unitSettings: createSurveyUnitSettings({
        inputUnitSystem: UNIT_SYSTEM.MIXED_API,
      }),

      stations,
    });

    const siDataset = createSurveyDataset({
      id: "survey-si-01",
      wellboreId: "wellbore-si-01",

      configuration: createValidConfiguration(),

      unitSettings: createSurveyUnitSettings({
        inputUnitSystem: UNIT_SYSTEM.SI,
      }),

      stations,
    });

    const mixedApiResult = processSurveyDataset(mixedApiDataset);

    const siResult = processSurveyDataset(siDataset);

    /*
     * Ambos perfiles conservan el MD interno en metros.
     * Both profiles keep internal MD in meters.
     */
    expect(mixedApiResult.trajectory[1].md).toBe(30);

    expect(siResult.trajectory[1].md).toBe(30);

    /*
     * SI: 5° sobre 30 m = 5°/30 m.
     * Mixed API: 5° sobre 30 m = 5.08°/100 ft.
     */
    expect(siResult.trajectory[1].dls).toBeCloseTo(5, 12);

    expect(mixedApiResult.trajectory[1].dls).toBeCloseTo(5.08, 12);

    expect(mixedApiResult.trajectory[1].buildRate).toBeCloseTo(5.08, 12);
  });

  it("convierte API US Survey Feet a metros internos con su relación exacta / converts API US Survey Feet to internal meters using its exact relationship", () => {
    const dataset = createSurveyDataset({
      id: "survey-api-us-01",
      wellboreId: "wellbore-api-us-01",

      configuration: createValidConfiguration(),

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
          azi: 90,
        },
      ],
    });

    const result = processSurveyDataset(dataset);

    const expectedMeters = 100 * (1200 / 3937);

    expect(result.trajectory[1].md).toBeCloseTo(expectedMeters, 15);

    /*
     * El intervalo y la longitud de referencia
     * usan ambos 100 US Survey Feet.
     *
     * The interval and reference length
     * both use 100 US Survey Feet.
     */
    expect(result.trajectory[1].dls).toBeCloseTo(5, 12);

    expect(result.trajectory[1].buildRate).toBeCloseTo(5, 12);
  });
});
