import {
  GYRO_TYPE,
  SURVEY_TOOL_CATEGORY,
  SURVEY_TOOL_CONTRACTOR,
} from "../survey/surveyToolCatalog.js";

const VALID_TOOL_CATEGORIES = new Set(
  Object.values(SURVEY_TOOL_CATEGORY),
);

const VALID_GYRO_TYPES = new Set(Object.values(GYRO_TYPE));

const VALID_CONTRACTORS = new Set(
  Object.values(SURVEY_TOOL_CONTRACTOR),
);

/**
 * Verifica que un valor sea texto no vacío.
 * Checks whether a value is a non-empty string.
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Verifica que un valor sea null o texto no vacío.
 * Checks whether a value is null or a non-empty string.
 */
function isOptionalText(value) {
  return value === null || isNonEmptyString(value);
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
 * Agrega una advertencia estructurada.
 * Adds a structured validation warning.
 */
function addWarning(warnings, code, field, message) {
  warnings.push({
    code,
    field,
    message,
  });
}

/**
 * Valida una herramienta de survey.
 * Validates a survey tool.
 */
export function validateSurveyTool(tool) {
  const errors = [];
  const warnings = [];

  if (!tool || typeof tool !== "object") {
    addError(
      errors,
      "INVALID_SURVEY_TOOL",
      "surveyTool",
      "Survey tool must be an object.",
    );

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  const {
    category,
    gyroType,
    contractor,
    name,
    description,
    errorModel,
  } = tool;

  if (!VALID_TOOL_CATEGORIES.has(category)) {
    addError(
      errors,
      "INVALID_SURVEY_TOOL_CATEGORY",
      "category",
      "Survey tool category is invalid.",
    );
  }

  if (category === SURVEY_TOOL_CATEGORY.UNDEFINED) {
    addWarning(
      warnings,
      "SURVEY_TOOL_CATEGORY_UNDEFINED",
      "category",
      "Survey tool category has not been defined.",
    );
  }

  if (category === SURVEY_TOOL_CATEGORY.GYRO) {
    if (!VALID_GYRO_TYPES.has(gyroType)) {
      addError(
        errors,
        "GYRO_TYPE_REQUIRED",
        "gyroType",
        "A valid Gyro type is required for Gyro tools.",
      );
    }
  } else if (gyroType !== null) {
    addError(
      errors,
      "GYRO_TYPE_NOT_ALLOWED",
      "gyroType",
      "Gyro type is only allowed for Gyro tools.",
    );
  }

  if (
    contractor !== null &&
    !VALID_CONTRACTORS.has(contractor)
  ) {
    addError(
      errors,
      "INVALID_SURVEY_TOOL_CONTRACTOR",
      "contractor",
      "Survey tool contractor is invalid.",
    );
  }

  if (!isNonEmptyString(name)) {
    addError(
      errors,
      "SURVEY_TOOL_NAME_REQUIRED",
      "name",
      "Survey tool name is required.",
    );
  }

  if (!isOptionalText(description)) {
    addError(
      errors,
      "INVALID_SURVEY_TOOL_DESCRIPTION",
      "description",
      "Survey tool description must be a non-empty string or null.",
    );
  }

  if (!errorModel || typeof errorModel !== "object") {
    addError(
      errors,
      "ERROR_MODEL_REQUIRED",
      "errorModel",
      "Error model information is required.",
    );
  } else {
    const { id, revision } = errorModel;

    if (!isOptionalText(id)) {
      addError(
        errors,
        "INVALID_ERROR_MODEL_ID",
        "errorModel.id",
        "Error model ID must be a non-empty string or null.",
      );
    }

    if (!isOptionalText(revision)) {
      addError(
        errors,
        "INVALID_ERROR_MODEL_REVISION",
        "errorModel.revision",
        "Error model revision must be a non-empty string or null.",
      );
    }

    if (id && !revision) {
      addError(
        errors,
        "ERROR_MODEL_REVISION_REQUIRED",
        "errorModel.revision",
        "Error model revision is required when an ID is provided.",
      );
    }

    if (revision && !id) {
      addError(
        errors,
        "ERROR_MODEL_ID_REQUIRED",
        "errorModel.id",
        "Error model ID is required when a revision is provided.",
      );
    }

    if (!id && !revision) {
      addWarning(
        warnings,
        "ERROR_MODEL_NOT_SELECTED",
        "errorModel",
        "An error model has not been selected.",
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}