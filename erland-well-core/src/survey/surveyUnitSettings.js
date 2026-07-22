import {
  getUnitSystemProfile,
  LENGTH_UNIT,
  UNIT_SYSTEM,
} from "../constants/unitSystems.js";

/**
 * Unidad lineal canónica utilizada internamente.
 * Canonical linear unit used internally.
 */
export const INTERNAL_LENGTH_UNIT =
  LENGTH_UNIT.METERS;

/**
 * Crea la configuración de unidades de un survey.
 * Creates the unit settings for a survey.
 *
 * Input:
 * Unidad original de los datos ingresados o importados.
 * Original unit of entered or imported data.
 *
 * Internal:
 * Unidad normalizada utilizada por los cálculos del Core.
 * Normalized unit used by Core calculations.
 */
export function createSurveyUnitSettings({
  inputUnitSystem = UNIT_SYSTEM.SI,
  inputLengthUnit = null,
} = {}) {
  const inputProfile =
    getUnitSystemProfile(inputUnitSystem);

  const resolvedInputLengthUnit =
    inputLengthUnit ??
    inputProfile.linear.measuredDepth;

  return {
    input: {
      unitSystem: inputUnitSystem,
      lengthUnit: resolvedInputLengthUnit,

      directionalRateUnit:
        inputProfile.directionalRates
          .doglegSeverity,
    },

    internal: {
      lengthUnit: INTERNAL_LENGTH_UNIT,
    },
  };
}

// SI
// {
//   input: {
//     unitSystem: "si",
//     lengthUnit: "m",
//     directionalRateUnit: "deg_per_30_m",
//   },

//   internal: {
//     lengthUnit: "m",
//   },
// }
// API
// {
//   input: {
//     unitSystem: "api",
//     lengthUnit: "ft",
//     directionalRateUnit: "deg_per_100_ft",
//   },

//   internal: {
//     lengthUnit: "m",
//   },
// }
// Mixed API
// {
//   input: {
//     unitSystem: "mixed_api",
//     lengthUnit: "m",
//     directionalRateUnit: "deg_per_100_ft",
//   },

//   internal: {
//     lengthUnit: "m",
//   },
// }