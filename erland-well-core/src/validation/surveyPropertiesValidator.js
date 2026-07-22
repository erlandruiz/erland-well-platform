import { SURVEY_TYPE } from "../survey/surveyProperties.js";

const VALID_SURVEY_TYPES = new Set(Object.values(SURVEY_TYPE));

/**
 * Verifica que un valor sea un texto no vacío.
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
 * Convierte una fecha local ISO en milisegundos.
 * Converts a local ISO date-time into milliseconds.
 */
function parseLocalDateTime(value) {
  if (typeof value !== "string") {
    return null;
  }

  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/,
  );

  if (!match) {
    return null;
  }

  const [, year, month, day, hour, minute, second = "0"] = match;

  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  );

  const isValid =
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day) &&
    date.getHours() === Number(hour) &&
    date.getMinutes() === Number(minute) &&
    date.getSeconds() === Number(second);

  return isValid ? date.getTime() : null;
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
 * Valida las propiedades generales de un survey.
 * Validates the general properties of a survey.
 */
export function validateSurveyProperties(properties) {
  const errors = [];
  const warnings = [];

  if (!properties || typeof properties !== "object") {
    addError(
      errors,
      "INVALID_SURVEY_PROPERTIES",
      "surveyProperties",
      "Survey properties must be an object.",
    );

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  const {
    details,
    surveyDate,
    instrumentSelection,
    settings,
  } = properties;

  if (!details || typeof details !== "object") {
    addError(
      errors,
      "SURVEY_DETAILS_REQUIRED",
      "details",
      "Survey details are required.",
    );
  } else {
    if (!isNonEmptyString(details.name)) {
      addError(
        errors,
        "SURVEY_NAME_REQUIRED",
        "details.name",
        "Survey name is required.",
      );
    }

    const optionalDetailFields = [
      ["description", details.description],
      ["company", details.company],
      ["engineer", details.engineer],
    ];

    for (const [field, value] of optionalDetailFields) {
      if (!isOptionalText(value)) {
        addError(
          errors,
          "INVALID_SURVEY_DETAIL",
          `details.${field}`,
          `${field} must be a non-empty string or null.`,
        );
      }
    }
  }

  if (!surveyDate || typeof surveyDate !== "object") {
    addError(
      errors,
      "SURVEY_DATE_REQUIRED",
      "surveyDate",
      "Survey date information is required.",
    );
  } else {
    const startedTimestamp =
      surveyDate.startedAt === null
        ? null
        : parseLocalDateTime(surveyDate.startedAt);

    const endedTimestamp =
      surveyDate.endedAt === null
        ? null
        : parseLocalDateTime(surveyDate.endedAt);

    if (
      surveyDate.startedAt !== null &&
      startedTimestamp === null
    ) {
      addError(
        errors,
        "INVALID_SURVEY_START_DATE",
        "surveyDate.startedAt",
        "Survey start date must use YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss.",
      );
    }

    if (
      surveyDate.endedAt !== null &&
      endedTimestamp === null
    ) {
      addError(
        errors,
        "INVALID_SURVEY_END_DATE",
        "surveyDate.endedAt",
        "Survey end date must use YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss.",
      );
    }

    if (
      startedTimestamp !== null &&
      endedTimestamp !== null &&
      endedTimestamp < startedTimestamp
    ) {
      addError(
        errors,
        "SURVEY_END_BEFORE_START",
        "surveyDate.endedAt",
        "Survey end date cannot be earlier than the start date.",
      );
    }
  }

  if (
    !instrumentSelection ||
    typeof instrumentSelection !== "object"
  ) {
    addError(
      errors,
      "INSTRUMENT_SELECTION_REQUIRED",
      "instrumentSelection",
      "Instrument selection is required.",
    );
  } else {
    if (
      !VALID_SURVEY_TYPES.has(
        instrumentSelection.surveyType,
      )
    ) {
      addError(
        errors,
        "INVALID_SURVEY_TYPE",
        "instrumentSelection.surveyType",
        "Survey type is invalid.",
      );
    }

    if (
      instrumentSelection.surveyTool !== null &&
      typeof instrumentSelection.surveyTool !== "object"
    ) {
      addError(
        errors,
        "INVALID_SURVEY_TOOL",
        "instrumentSelection.surveyTool",
        "Survey tool must be an object or null.",
      );
    }

    if (instrumentSelection.surveyTool === null) {
      addWarning(
        warnings,
        "SURVEY_TOOL_NOT_SELECTED",
        "instrumentSelection.surveyTool",
        "A survey tool has not been selected.",
      );
    }
  }

  if (!settings || typeof settings !== "object") {
    addError(
      errors,
      "SURVEY_SETTINGS_REQUIRED",
      "settings",
      "Survey settings are required.",
    );
  } else {
    if (typeof settings.isLocked !== "boolean") {
      addError(
        errors,
        "INVALID_SURVEY_LOCK_SETTING",
        "settings.isLocked",
        "Survey locked setting must be boolean.",
      );
    }

    if (
      typeof settings.defaultBlankFieldsEnabled !== "boolean"
    ) {
      addError(
        errors,
        "INVALID_BLANK_FIELDS_SETTING",
        "settings.defaultBlankFieldsEnabled",
        "Default blank fields setting must be boolean.",
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}