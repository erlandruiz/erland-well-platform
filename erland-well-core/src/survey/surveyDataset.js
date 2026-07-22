import {
  createSurveyConfiguration,
} from "./surveyConfiguration.js";

import {
  createSurveyUnitSettings,
} from "./surveyUnitSettings.js";

/**
 * Tipos de conjuntos de datos del survey.
 * Survey dataset types.
 */
export const SURVEY_DATASET_TYPE = {
  PLANNED: "planned",
  ACTUAL: "actual",
};

/**
 * Normaliza un texto opcional.
 * Normalizes an optional text value.
 */
function normalizeOptionalText(value) {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : null;
}

/**
 * Crea un conjunto completo de datos de survey.
 * Creates a complete survey dataset.
 */
export function createSurveyDataset({
  id = null,
  wellboreId = null,
  type = SURVEY_DATASET_TYPE.ACTUAL,

  configuration = null,
  unitSettings = null,

  stations = [],
} = {}) {
  return {
    id: normalizeOptionalText(id),
    wellboreId: normalizeOptionalText(wellboreId),
    type,

    configuration:
      configuration ?? createSurveyConfiguration(),

    /*
     * Define cómo interpretar las estaciones originales
     * y qué unidad utilizar internamente.
     *
     * Defines how original stations are interpreted
     * and which unit is used internally.
     */
    unitSettings:
      unitSettings ?? createSurveyUnitSettings(),

    stations: Array.isArray(stations)
      ? stations
      : [],
  };
}

// Survey Dataset
// ├── ID
// ├── Wellbore ID
// ├── Type
// ├── Configuration
// ├── Unit Settings
// │   ├── Input
// │   │   ├── Unit System
// │   │   ├── Length Unit
// │   │   └── Directional Rate Unit
// │   └── Internal
// │       └── Length Unit: metros
// └── Stations