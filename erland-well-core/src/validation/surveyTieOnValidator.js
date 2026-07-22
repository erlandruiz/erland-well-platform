import {
  TIE_ON_DEPTH_REFERENCE,
  TIE_ON_MODE,
} from "../survey/surveyTieOn.js";

const VALID_TIE_ON_MODES = new Set(Object.values(TIE_ON_MODE));

const VALID_DEPTH_REFERENCES = new Set(
  Object.values(TIE_ON_DEPTH_REFERENCE),
);

const ZERO_TOLERANCE = 1e-9;

/**
 * Verifica que un valor sea un número finito.
 * Checks whether a value is a finite number.
 */
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Verifica que un valor sea prácticamente cero.
 * Checks whether a value is effectively zero.
 */
function isZero(value) {
  return (
    isFiniteNumber(value) &&
    Math.abs(value) <= ZERO_TOLERANCE
  );
}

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
 * Valida la configuración Tie-on de un survey.
 * Validates a survey Tie-on configuration.
 */
export function validateSurveyTieOn(tieOn) {
  const errors = [];
  const warnings = [];

  if (!tieOn || typeof tieOn !== "object") {
    addError(
      errors,
      "INVALID_SURVEY_TIE_ON",
      "tieOn",
      "Survey Tie-on must be an object.",
    );

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  const {
    mode,
    depthReference,
    sourceSurvey,
    point,
  } = tieOn;

  if (!VALID_TIE_ON_MODES.has(mode)) {
    addError(
      errors,
      "INVALID_TIE_ON_MODE",
      "mode",
      "Tie-on mode is invalid.",
    );
  }

  if (!VALID_DEPTH_REFERENCES.has(depthReference)) {
    addError(
      errors,
      "INVALID_TIE_ON_DEPTH_REFERENCE",
      "depthReference",
      "Tie-on depth reference is invalid.",
    );
  }

  if (!sourceSurvey || typeof sourceSurvey !== "object") {
    addError(
      errors,
      "SOURCE_SURVEY_REQUIRED",
      "sourceSurvey",
      "Source survey information is required.",
    );
  } else {
    if (typeof sourceSurvey.isDefinitive !== "boolean") {
      addError(
        errors,
        "INVALID_SOURCE_SURVEY_DEFINITIVE_SETTING",
        "sourceSurvey.isDefinitive",
        "Source survey definitive setting must be boolean.",
      );
    }

    if (mode === TIE_ON_MODE.FROM_SURVEY) {
      if (!isNonEmptyString(sourceSurvey.id)) {
        addError(
          errors,
          "SOURCE_SURVEY_ID_REQUIRED",
          "sourceSurvey.id",
          "Source survey ID is required for From Survey mode.",
        );
      }
    } else {
      if (sourceSurvey.id !== null) {
        addError(
          errors,
          "SOURCE_SURVEY_ID_NOT_ALLOWED",
          "sourceSurvey.id",
          "Source survey ID is only allowed for From Survey mode.",
        );
      }

      if (sourceSurvey.isDefinitive === true) {
        addError(
          errors,
          "SOURCE_SURVEY_DEFINITIVE_NOT_ALLOWED",
          "sourceSurvey.isDefinitive",
          "Definitive source setting is only allowed for From Survey mode.",
        );
      }
    }
  }

  if (!point || typeof point !== "object") {
    addError(
      errors,
      "TIE_ON_POINT_REQUIRED",
      "point",
      "Tie-on point is required.",
    );
  } else {
    const numericFields = [
      ["md", point.md],
      ["inc", point.inc],
      ["azi", point.azi],
      ["tvd", point.tvd],
      ["north", point.north],
      ["east", point.east],
    ];

    for (const [field, value] of numericFields) {
      if (!isFiniteNumber(value)) {
        addError(
          errors,
          "INVALID_TIE_ON_POINT_VALUE",
          `point.${field}`,
          `Tie-on ${field} must be a finite number.`,
        );
      }
    }

    if (isFiniteNumber(point.md) && point.md < 0) {
      addError(
        errors,
        "INVALID_TIE_ON_MD",
        "point.md",
        "Tie-on MD must be greater than or equal to zero.",
      );
    }

    if (
      isFiniteNumber(point.inc) &&
      (point.inc < 0 || point.inc > 180)
    ) {
      addError(
        errors,
        "INVALID_TIE_ON_INCLINATION",
        "point.inc",
        "Tie-on inclination must be between 0 and 180 degrees.",
      );
    }

    if (
      isFiniteNumber(point.azi) &&
      (point.azi < 0 || point.azi >= 360)
    ) {
      addError(
        errors,
        "INVALID_TIE_ON_AZIMUTH",
        "point.azi",
        "Tie-on azimuth must be greater than or equal to 0 and less than 360 degrees.",
      );
    }

    if (mode === TIE_ON_MODE.FROM_SURFACE) {
      const lockedFields = [
        ["md", point.md],
        ["azi", point.azi],
        ["tvd", point.tvd],
        ["north", point.north],
        ["east", point.east],
      ];

      for (const [field, value] of lockedFields) {
        if (!isZero(value)) {
          addError(
            errors,
            "FROM_SURFACE_FIELD_MUST_BE_ZERO",
            `point.${field}`,
            `Tie-on ${field} must be zero in From Surface mode.`,
          );
        }
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}