import { describe, expect, it } from "vitest";

import {
  compareSurveyDatasets,
} from "../src/comparison/surveyDatasetComparison.js";

import {
  createSurveyConfiguration,
} from "../src/survey/surveyConfiguration.js";

import {
  createSurveyDataset,
  SURVEY_DATASET_TYPE,
} from "../src/survey/surveyDataset.js";

import {
  createSurveyProperties,
} from "../src/survey/surveyProperties.js";

/**
 * Crea una configuración válida para las pruebas.
 * Creates a valid configuration for the tests.
 */
function createValidConfiguration(name) {
  return createSurveyConfiguration({
    general: createSurveyProperties({
      name,
      company: "Erland Well",
      surveyTool: {
        id: "gyro-tool-01",
      },
    }),
  });
}

describe("Survey dataset comparison / Comparación de datasets de survey", () => {
  it("compara Planned contra Actual usando interpolación por MD / compares Planned against Actual using MD interpolation", () => {
    const plannedDataset = createSurveyDataset({
      id: "survey-planned-01",
      wellboreId: "wellbore-01",
      type: SURVEY_DATASET_TYPE.PLANNED,

      configuration: createValidConfiguration(
        "Planned Survey 01",
      ),

      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
        {
          md: 100,
          inc: 10,
          azi: 90,
        },
      ],
    });

    const actualDataset = createSurveyDataset({
      id: "survey-actual-01",
      wellboreId: "wellbore-01",
      type: SURVEY_DATASET_TYPE.ACTUAL,

      configuration: createValidConfiguration(
        "Actual Survey 01",
      ),

      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
        {
          md: 50,
          inc: 6,
          azi: 92,
        },
        {
          md: 100,
          inc: 12,
          azi: 95,
        },
      ],
    });

    const result = compareSurveyDatasets(
      plannedDataset,
      actualDataset,
    );

    expect(result.matched).toHaveLength(3);
    expect(result.unmatchedActual).toEqual([]);

    const interpolatedComparison =
      result.matched.find(
        (comparison) => comparison.md === 50,
      );

    expect(interpolatedComparison).toBeDefined();

    expect(
      interpolatedComparison.plannedWasInterpolated,
    ).toBe(true);

    expect(
      interpolatedComparison.deltaInc,
    ).not.toBeNull();

    expect(
      interpolatedComparison.deltaClosureDistance,
    ).not.toBeNull();
  });

  it("devuelve ambos datasets procesados / returns both processed datasets", () => {
    const plannedDataset = createSurveyDataset({
      id: "survey-planned-02",
      wellboreId: "wellbore-02",
      type: SURVEY_DATASET_TYPE.PLANNED,

      configuration: createValidConfiguration(
        "Planned Survey 02",
      ),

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

    const actualDataset = createSurveyDataset({
      id: "survey-actual-02",
      wellboreId: "wellbore-02",
      type: SURVEY_DATASET_TYPE.ACTUAL,

      configuration: createValidConfiguration(
        "Actual Survey 02",
      ),

      stations: [
        {
          md: 0,
          inc: 0,
          azi: 0,
        },
        {
          md: 100,
          inc: 6,
          azi: 91,
        },
      ],
    });

    const result = compareSurveyDatasets(
      plannedDataset,
      actualDataset,
    );

    expect(result.plannedDataset.trajectory).toHaveLength(2);
    expect(result.actualDataset.trajectory).toHaveLength(2);

    expect(result.plannedDataset.id).toBe(
      "survey-planned-02",
    );

    expect(result.actualDataset.id).toBe(
      "survey-actual-02",
    );
  });

  it("rechaza tipos de dataset incorrectos / rejects incorrect dataset types", () => {
    const actualAsPlanned = createSurveyDataset({
      id: "survey-incorrect-01",
      wellboreId: "wellbore-03",
      type: SURVEY_DATASET_TYPE.ACTUAL,
    });

    const validActual = createSurveyDataset({
      id: "survey-actual-03",
      wellboreId: "wellbore-03",
      type: SURVEY_DATASET_TYPE.ACTUAL,
    });

    expect(() =>
      compareSurveyDatasets(
        actualAsPlanned,
        validActual,
      ),
    ).toThrow(
      "The planned dataset must use the planned type.",
    );

    const validPlanned = createSurveyDataset({
      id: "survey-planned-03",
      wellboreId: "wellbore-03",
      type: SURVEY_DATASET_TYPE.PLANNED,
    });

    const plannedAsActual = createSurveyDataset({
      id: "survey-incorrect-02",
      wellboreId: "wellbore-03",
      type: SURVEY_DATASET_TYPE.PLANNED,
    });

    expect(() =>
      compareSurveyDatasets(
        validPlanned,
        plannedAsActual,
      ),
    ).toThrow(
      "The actual dataset must use the actual type.",
    );
  });

  it("rechaza datasets de diferentes wellbores / rejects datasets from different wellbores", () => {
    const plannedDataset = createSurveyDataset({
      id: "survey-planned-04",
      wellboreId: "wellbore-04",
      type: SURVEY_DATASET_TYPE.PLANNED,
    });

    const actualDataset = createSurveyDataset({
      id: "survey-actual-04",
      wellboreId: "wellbore-05",
      type: SURVEY_DATASET_TYPE.ACTUAL,
    });

    expect(() =>
      compareSurveyDatasets(
        plannedDataset,
        actualDataset,
      ),
    ).toThrow(
      "Planned and Actual datasets must belong to the same wellbore.",
    );
  });

  it("excluye el Tie-on sintético de la comparación Actual / excludes the synthetic Actual Tie-on from comparison", () => {
    const plannedDataset = createSurveyDataset({
      id: "survey-planned-05",
      wellboreId: "wellbore-06",
      type: SURVEY_DATASET_TYPE.PLANNED,

      configuration: createValidConfiguration(
        "Planned Survey 05",
      ),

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

    const actualDataset = createSurveyDataset({
      id: "survey-actual-05",
      wellboreId: "wellbore-06",
      type: SURVEY_DATASET_TYPE.ACTUAL,

      configuration: createValidConfiguration(
        "Actual Survey 05",
      ),

      stations: [
        {
          md: 100,
          inc: 6,
          azi: 92,
        },
      ],
    });

    const result = compareSurveyDatasets(
      plannedDataset,
      actualDataset,
    );

    /*
     * El procesador agrega el Tie-on al Actual.
     * The processor adds the Tie-on to Actual.
     */
    expect(result.actualDataset.trajectory).toHaveLength(2);

    /*
     * La comparación solo contiene la estación real.
     * The comparison only contains the real station.
     */
    expect(result.matched).toHaveLength(1);
    expect(result.matched[0].md).toBe(100);
    expect(result.matched[0].actual.isTieOn).not.toBe(true);
  });
});