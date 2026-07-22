import { SURVEY_DATASET_TYPE } from "../survey/surveyDataset.js";
import { validateSurveyConfiguration } from "./surveyConfigurationValidator.js";
import { validateSurveyList } from "./surveyValidator.js";

import { validateSurveyUnitSettings } from "./surveyUnitSettingsValidator.js";

const VALID_DATASET_TYPES = new Set(Object.values(SURVEY_DATASET_TYPE));

/**
 * Verifica que un valor sea texto no vacío.
 * Checks whether a value is a non-empty string.
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Agrega un error estructurado.
 * Adds a structured validation error.
 */
function addError(errors, code, field, message) {
  errors.push({
    code,
    field,
    message,
  });
}

/**
 * Agrega un prefijo a los campos de los resultados.
 * Adds a prefix to result fields.
 */
function prefixIssues(issues, prefix) {
  return issues.map((issue) => ({
    ...issue,
    field: issue.field ? `${prefix}.${issue.field}` : prefix,
  }));
}

/**
 * Valida un conjunto completo de datos de survey.
 * Validates a complete survey dataset.
 */
export function validateSurveyDataset(dataset) {
  const errors = [];
  const warnings = [];

  if (!dataset || typeof dataset !== "object") {
    addError(
      errors,
      "INVALID_SURVEY_DATASET",
      "surveyDataset",
      "Survey dataset must be an object.",
    );

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  if (!isNonEmptyString(dataset.id)) {
    addError(
      errors,
      "SURVEY_DATASET_ID_REQUIRED",
      "id",
      "Survey dataset ID is required.",
    );
  }

  if (!isNonEmptyString(dataset.wellboreId)) {
    addError(
      errors,
      "SURVEY_DATASET_WELLBORE_ID_REQUIRED",
      "wellboreId",
      "Wellbore ID is required.",
    );
  }

  if (!VALID_DATASET_TYPES.has(dataset.type)) {
    addError(
      errors,
      "INVALID_SURVEY_DATASET_TYPE",
      "type",
      "Survey dataset type is invalid.",
    );
  }

  const configurationResult = validateSurveyConfiguration(
    dataset.configuration,
  );

  errors.push(...prefixIssues(configurationResult.errors, "configuration"));

  warnings.push(...prefixIssues(configurationResult.warnings, "configuration"));

  /*
   * Valida las unidades originales y la unidad interna.
   * Validates original units and the internal unit.
   */
  const unitSettingsResult = validateSurveyUnitSettings(dataset.unitSettings);

  errors.push(...prefixIssues(unitSettingsResult.errors, "unitSettings"));

  warnings.push(...prefixIssues(unitSettingsResult.warnings, "unitSettings"));

  if (!Array.isArray(dataset.stations)) {
    addError(
      errors,
      "INVALID_SURVEY_DATASET_STATIONS",
      "stations",
      "Survey dataset stations must be an array.",
    );
  } else {
    try {
      /*
       * Reutiliza las reglas existentes para MD, INC y AZI.
       * Reuses the existing rules for MD, INC and AZI.
       */
      validateSurveyList(dataset.stations);
    } catch (error) {
      addError(
        errors,
        "INVALID_SURVEY_DATASET_STATIONS",
        "stations",
        error instanceof Error
          ? error.message
          : "Survey dataset stations are invalid.",
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

// Este archivo valida:

// Survey Dataset
// ├── Identificadores
// ├── Type
// ├── Configuration
// ├── Unit Settings
// │   ├── Input
// │   └── Internal
// └── Stations