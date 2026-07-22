/**
 * Verifica que un valor sea un número finito.
 * Checks whether a value is a finite number.
 */
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Verifica que un valor sea null o un número positivo.
 * Checks whether a value is null or a positive number.
 */
function isOptionalPositiveNumber(value) {
  return value === null || (isFiniteNumber(value) && value > 0);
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
 * Valida la configuración de validación de un survey.
 * Validates a survey validation settings object.
 */
export function validateSurveyValidationSettings(settings) {
  const errors = [];
  const warnings = [];

  if (!settings || typeof settings !== "object") {
    addError(
      errors,
      "INVALID_SURVEY_VALIDATION_SETTINGS",
      "validationSettings",
      "Survey validation settings must be an object.",
    );

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  const {
    sequence,
    ranges,
    limits,
    requirements,
    behavior,
  } = settings;

  if (!sequence || typeof sequence !== "object") {
    addError(
      errors,
      "VALIDATION_SEQUENCE_REQUIRED",
      "sequence",
      "Survey sequence validation settings are required.",
    );
  } else {
    const sequenceFields = [
      ["requireStrictMdIncrease", sequence.requireStrictMdIncrease],
      [
        "requireStrictDateTimeIncrease",
        sequence.requireStrictDateTimeIncrease,
      ],
      ["allowDuplicateMd", sequence.allowDuplicateMd],
    ];

    for (const [field, value] of sequenceFields) {
      if (typeof value !== "boolean") {
        addError(
          errors,
          "INVALID_SEQUENCE_SETTING",
          `sequence.${field}`,
          `${field} must be boolean.`,
        );
      }
    }

    if (
      sequence.requireStrictMdIncrease === true &&
      sequence.allowDuplicateMd === true
    ) {
      addError(
        errors,
        "CONFLICTING_MD_SEQUENCE_SETTINGS",
        "sequence",
        "Duplicate MD cannot be allowed when strict MD increase is required.",
      );
    }
  }

  if (!ranges || typeof ranges !== "object") {
    addError(
      errors,
      "VALIDATION_RANGES_REQUIRED",
      "ranges",
      "Survey range validation settings are required.",
    );
  } else {
    if (!isFiniteNumber(ranges.minimumInclination)) {
      addError(
        errors,
        "INVALID_MINIMUM_INCLINATION",
        "ranges.minimumInclination",
        "Minimum inclination must be a finite number.",
      );
    }

    if (!isFiniteNumber(ranges.maximumInclination)) {
      addError(
        errors,
        "INVALID_MAXIMUM_INCLINATION",
        "ranges.maximumInclination",
        "Maximum inclination must be a finite number.",
      );
    }

    if (
      isFiniteNumber(ranges.minimumInclination) &&
      (ranges.minimumInclination < 0 ||
        ranges.minimumInclination > 180)
    ) {
      addError(
        errors,
        "MINIMUM_INCLINATION_OUT_OF_RANGE",
        "ranges.minimumInclination",
        "Minimum inclination must be between 0 and 180 degrees.",
      );
    }

    if (
      isFiniteNumber(ranges.maximumInclination) &&
      (ranges.maximumInclination < 0 ||
        ranges.maximumInclination > 180)
    ) {
      addError(
        errors,
        "MAXIMUM_INCLINATION_OUT_OF_RANGE",
        "ranges.maximumInclination",
        "Maximum inclination must be between 0 and 180 degrees.",
      );
    }

    if (
      isFiniteNumber(ranges.minimumInclination) &&
      isFiniteNumber(ranges.maximumInclination) &&
      ranges.maximumInclination < ranges.minimumInclination
    ) {
      addError(
        errors,
        "INVALID_INCLINATION_RANGE",
        "ranges.maximumInclination",
        "Maximum inclination cannot be lower than minimum inclination.",
      );
    }

    if (typeof ranges.normalizeAzimuth !== "boolean") {
      addError(
        errors,
        "INVALID_AZIMUTH_NORMALIZATION_SETTING",
        "ranges.normalizeAzimuth",
        "Azimuth normalization setting must be boolean.",
      );
    }
  }

  if (!limits || typeof limits !== "object") {
    addError(
      errors,
      "VALIDATION_LIMITS_REQUIRED",
      "limits",
      "Survey limit validation settings are required.",
    );
  } else {
    if (!isOptionalPositiveNumber(limits.maximumSurveyInterval)) {
      addError(
        errors,
        "INVALID_MAXIMUM_SURVEY_INTERVAL",
        "limits.maximumSurveyInterval",
        "Maximum survey interval must be null or a positive number.",
      );
    }

    if (!isOptionalPositiveNumber(limits.maximumDlsWarning)) {
      addError(
        errors,
        "INVALID_MAXIMUM_DLS_WARNING",
        "limits.maximumDlsWarning",
        "Maximum DLS warning must be null or a positive number.",
      );
    }
  }

  if (!requirements || typeof requirements !== "object") {
    addError(
      errors,
      "VALIDATION_REQUIREMENTS_REQUIRED",
      "requirements",
      "Survey validation requirements are required.",
    );
  } else {
    const requirementFields = [
      ["requireSurveyTool", requirements.requireSurveyTool],
      ["requireTieOn", requirements.requireTieOn],
      [
        "validateCoordinateSystem",
        requirements.validateCoordinateSystem,
      ],
      [
        "validateElevationReference",
        requirements.validateElevationReference,
      ],
      [
        "validateMagneticReference",
        requirements.validateMagneticReference,
      ],
    ];

    for (const [field, value] of requirementFields) {
      if (typeof value !== "boolean") {
        addError(
          errors,
          "INVALID_VALIDATION_REQUIREMENT",
          `requirements.${field}`,
          `${field} must be boolean.`,
        );
      }
    }
  }

  if (!behavior || typeof behavior !== "object") {
    addError(
      errors,
      "VALIDATION_BEHAVIOR_REQUIRED",
      "behavior",
      "Survey validation behavior settings are required.",
    );
  } else {
    if (typeof behavior.blockCalculationOnErrors !== "boolean") {
      addError(
        errors,
        "INVALID_BLOCK_CALCULATION_SETTING",
        "behavior.blockCalculationOnErrors",
        "Block calculation on errors setting must be boolean.",
      );
    }

    if (typeof behavior.showWarnings !== "boolean") {
      addError(
        errors,
        "INVALID_SHOW_WARNINGS_SETTING",
        "behavior.showWarnings",
        "Show warnings setting must be boolean.",
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

// - Todas las secciones obligatorias
// - Configuraciones booleanas
// - INC mínimo y máximo entre 0° y 180°
// - INC máximo no puede ser menor que INC mínimo
// - Maximum Survey Interval positivo o null
// - Maximum DLS Warning positivo o null
// - Evita permitir MD duplicados mientras exige incremento estricto