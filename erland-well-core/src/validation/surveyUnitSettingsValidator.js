import {
  DIRECTIONAL_RATE_UNIT,
  getUnitSystemProfile,
  LENGTH_UNIT,
  UNIT_SYSTEM,
} from "../constants/unitSystems.js";

import {
  INTERNAL_LENGTH_UNIT,
} from "../survey/surveyUnitSettings.js";

import {
  isSupportedLengthUnit,
} from "../units/lengthConversion.js";

const VALID_UNIT_SYSTEMS = new Set(
  Object.values(UNIT_SYSTEM),
);

const VALID_DIRECTIONAL_RATE_UNITS = new Set(
  Object.values(DIRECTIONAL_RATE_UNIT),
);

/**
 * Verifica que un valor sea un objeto.
 * Checks whether a value is an object.
 */
function isObject(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

/**
 * Agrega un error estructurado.
 * Adds a structured validation error.
 */
function addError(
  errors,
  code,
  field,
  message,
) {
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
function addWarning(
  warnings,
  code,
  field,
  message,
) {
  warnings.push({
    code,
    field,
    message,
  });
}

/**
 * Valida la configuración de unidades de un survey.
 * Validates survey unit settings.
 */
export function validateSurveyUnitSettings(
  unitSettings,
) {
  const errors = [];
  const warnings = [];

  if (!isObject(unitSettings)) {
    addError(
      errors,
      "INVALID_SURVEY_UNIT_SETTINGS",
      "unitSettings",
      "Survey unit settings must be an object.",
    );

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  const {
    input,
    internal,
  } = unitSettings;

  if (!isObject(input)) {
    addError(
      errors,
      "SURVEY_INPUT_UNITS_REQUIRED",
      "input",
      "Survey input units are required.",
    );
  } else {
    if (!VALID_UNIT_SYSTEMS.has(input.unitSystem)) {
      addError(
        errors,
        "INVALID_INPUT_UNIT_SYSTEM",
        "input.unitSystem",
        "Survey input unit system is invalid.",
      );
    }

    if (!isSupportedLengthUnit(input.lengthUnit)) {
      addError(
        errors,
        "INVALID_INPUT_LENGTH_UNIT",
        "input.lengthUnit",
        "Survey input length unit is invalid.",
      );
    }

    if (
      !VALID_DIRECTIONAL_RATE_UNITS.has(
        input.directionalRateUnit,
      )
    ) {
      addError(
        errors,
        "INVALID_INPUT_DIRECTIONAL_RATE_UNIT",
        "input.directionalRateUnit",
        "Survey input directional rate unit is invalid.",
      );
    }

    /*
     * Una importación puede declarar una unidad lineal
     * diferente al perfil general seleccionado.
     *
     * An import may declare a linear unit different
     * from the selected general profile.
     */
    if (VALID_UNIT_SYSTEMS.has(input.unitSystem)) {
      const profile = getUnitSystemProfile(
        input.unitSystem,
      );

      if (
        isSupportedLengthUnit(input.lengthUnit) &&
        input.lengthUnit !==
          profile.linear.measuredDepth
      ) {
        addWarning(
          warnings,
          "INPUT_LENGTH_UNIT_DIFFERS_FROM_PROFILE",
          "input.lengthUnit",
          "Survey input length unit differs from the selected unit system profile.",
        );
      }

      if (
        VALID_DIRECTIONAL_RATE_UNITS.has(
          input.directionalRateUnit,
        ) &&
        input.directionalRateUnit !==
          profile.directionalRates
            .doglegSeverity
      ) {
        addWarning(
          warnings,
          "INPUT_DIRECTIONAL_RATE_DIFFERS_FROM_PROFILE",
          "input.directionalRateUnit",
          "Survey input directional rate unit differs from the selected unit system profile.",
        );
      }
    }
  }

  if (!isObject(internal)) {
    addError(
      errors,
      "SURVEY_INTERNAL_UNITS_REQUIRED",
      "internal",
      "Survey internal units are required.",
    );
  } else {
    if (!isSupportedLengthUnit(internal.lengthUnit)) {
      addError(
        errors,
        "INVALID_INTERNAL_LENGTH_UNIT",
        "internal.lengthUnit",
        "Survey internal length unit is invalid.",
      );
    } else if (
      internal.lengthUnit !==
      INTERNAL_LENGTH_UNIT
    ) {
      addError(
        errors,
        "UNSUPPORTED_INTERNAL_LENGTH_UNIT",
        "internal.lengthUnit",
        `Survey internal length unit must be ${INTERNAL_LENGTH_UNIT}.`,
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

// Este validador comprobará:

// Input
// ├── Unit System válido
// ├── Length Unit válida
// └── Directional Rate Unit válida

// Internal
// └── Length Unit obligatoriamente en metros