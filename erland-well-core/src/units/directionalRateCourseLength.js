import {
  DIRECTIONAL_RATE_UNIT,
  LENGTH_UNIT,
} from "../constants/unitSystems.js";

import {
  convertLength,
} from "./lengthConversion.js";

/**
 * Longitudes de referencia originales para tasas direccionales.
 * Original reference lengths for directional rates.
 */
const DIRECTIONAL_RATE_COURSE_LENGTHS = {
  [DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS]: {
    value: 30,
    unit: LENGTH_UNIT.METERS,
  },

  [DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET]: {
    value: 100,
    unit: LENGTH_UNIT.INTERNATIONAL_FEET,
  },

  [
    DIRECTIONAL_RATE_UNIT
      .DEGREES_PER_100_US_SURVEY_FEET
  ]: {
    value: 100,
    unit: LENGTH_UNIT.US_SURVEY_FEET,
  },
};

/**
 * Obtiene la longitud de referencia de una tasa direccional
 * convertida a la unidad lineal utilizada por el cálculo.
 *
 * Gets the directional-rate reference length converted
 * into the linear unit used by the calculation.
 */
export function getDirectionalRateCourseLength(
  directionalRateUnit,
  targetLengthUnit = LENGTH_UNIT.METERS,
) {
  const courseLength =
    DIRECTIONAL_RATE_COURSE_LENGTHS[
      directionalRateUnit
    ];

  if (!courseLength) {
    throw new Error(
      `Unsupported directional rate unit: ${directionalRateUnit}.`,
    );
  }

  return convertLength(
    courseLength.value,
    courseLength.unit,
    targetLengthUnit,
  );
}

// Esto permitirá que Minimum Curvature trabaje internamente en metros, pero calcule correctamente:

// SI
// DLS, Build y Turn → °/30 m

// API y Mixed API
// DLS, Build y Turn → °/100 ft

// API-US Survey Feet
// DLS, Build y Turn → °/100 US Survey ft