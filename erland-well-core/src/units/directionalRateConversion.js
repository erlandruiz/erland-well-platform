import {
  LENGTH_UNIT,
} from "../constants/unitSystems.js";

import {
  getDirectionalRateCourseLength,
} from "./directionalRateCourseLength.js";

/**
 * Verifica que un valor sea un número finito.
 * Checks whether a value is a finite number.
 */
function isFiniteNumber(value) {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

/**
 * Convierte una tasa direccional entre unidades compatibles.
 * Converts a directional rate between supported units.
 *
 * Ejemplos / Examples:
 * °/30 m → °/100 ft
 * °/100 ft → °/30 m
 * °/100 US Survey ft → °/100 ft
 */
export function convertDirectionalRate(
  value,
  fromRateUnit,
  toRateUnit,
) {
  if (value === null) {
    return null;
  }

  if (!isFiniteNumber(value)) {
    throw new Error(
      "Directional rate value must be a finite number or null.",
    );
  }

  if (fromRateUnit === toRateUnit) {
    return value;
  }

  /*
   * Las longitudes de referencia se expresan
   * en la misma unidad interna: metros.
   *
   * Reference lengths are expressed
   * in the same internal unit: meters.
   */
  const sourceCourseLength =
    getDirectionalRateCourseLength(
      fromRateUnit,
      LENGTH_UNIT.METERS,
    );

  const targetCourseLength =
    getDirectionalRateCourseLength(
      toRateUnit,
      LENGTH_UNIT.METERS,
    );

  /*
   * rateTarget = rateSource × targetLength / sourceLength
   */
  return (
    value *
    (targetCourseLength / sourceCourseLength)
  );
}