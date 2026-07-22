import { describe, expect, it } from "vitest";

import {
  UNIT_SYSTEM,
} from "../src/constants/unitSystems.js";

import {
  createSurveyConfiguration,
} from "../src/survey/surveyConfiguration.js";

import {
  createSurveyDataset,
  SURVEY_DATASET_TYPE,
} from "../src/survey/surveyDataset.js";

import {
  createSurveyUnitSettings,
} from "../src/survey/surveyUnitSettings.js";

describe("Survey dataset / Conjunto de datos del survey", () => {
  it("crea un dataset Actual con valores predeterminados / creates an Actual dataset with default values", () => {
    const dataset = createSurveyDataset();

    expect(dataset.id).toBeNull();
    expect(dataset.wellboreId).toBeNull();
    expect(dataset.type).toBe(
      SURVEY_DATASET_TYPE.ACTUAL,
    );

    expect(dataset.configuration).toEqual(
      createSurveyConfiguration(),
    );

    expect(dataset.unitSettings).toEqual(
      createSurveyUnitSettings(),
    );

    expect(dataset.stations).toEqual([]);
  });

  it("crea un dataset Planned con configuración, unidades y estaciones / creates a Planned dataset with configuration, units and stations", () => {
    const configuration =
      createSurveyConfiguration();

    const unitSettings =
      createSurveyUnitSettings({
        inputUnitSystem: UNIT_SYSTEM.API,
      });

    const stations = [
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
      id: "survey-plan-01",
      wellboreId: "wellbore-01",
      type: SURVEY_DATASET_TYPE.PLANNED,
      configuration,
      unitSettings,
      stations,
    });

    expect(dataset).toEqual({
      id: "survey-plan-01",
      wellboreId: "wellbore-01",
      type: SURVEY_DATASET_TYPE.PLANNED,
      configuration,
      unitSettings,
      stations,
    });

    expect(dataset.configuration).toBe(
      configuration,
    );

    expect(dataset.unitSettings).toBe(
      unitSettings,
    );

    expect(dataset.stations).toBe(stations);
  });

  it("normaliza identificadores y protege las estaciones / normalizes identifiers and protects stations", () => {
    const dataset = createSurveyDataset({
      id: "  survey-real-01  ",
      wellboreId: "  wellbore-02  ",
      stations: null,
    });

    expect(dataset.id).toBe(
      "survey-real-01",
    );

    expect(dataset.wellboreId).toBe(
      "wellbore-02",
    );

    expect(dataset.unitSettings).toEqual(
      createSurveyUnitSettings(),
    );

    expect(dataset.stations).toEqual([]);
  });
});