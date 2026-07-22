import {
  LENGTH_UNIT,
} from "../constants/unitSystems.js";

/**
 * Metros contenidos en un pie internacional.
 * Meters contained in one international foot.
 */
export const METERS_PER_INTERNATIONAL_FOOT =
  0.3048;

/**
 * Metros contenidos en un U.S. Survey Foot.
 * Meters contained in one U.S. Survey Foot.
 *
 * La relación exacta es 1200 / 3937.
 * The exact relationship is 1200 / 3937.
 */
export const METERS_PER_US_SURVEY_FOOT =
  1200 / 3937;

const METERS_PER_UNIT = {
  [LENGTH_UNIT.METERS]: 1,

  [LENGTH_UNIT.INTERNATIONAL_FEET]:
    METERS_PER_INTERNATIONAL_FOOT,

  [LENGTH_UNIT.US_SURVEY_FEET]:
    METERS_PER_US_SURVEY_FOOT,
};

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
 * Verifica que una unidad de longitud sea compatible.
 * Checks whether a length unit is supported.
 */
export function isSupportedLengthUnit(unit) {
  return Object.hasOwn(
    METERS_PER_UNIT,
    unit,
  );
}

/**
 * Convierte una longitud entre unidades compatibles.
 * Converts a length between supported units.
 */
export function convertLength(
  value,
  fromUnit,
  toUnit,
) {
  if (!isFiniteNumber(value)) {
    throw new Error(
      "Length value must be a finite number.",
    );
  }

  if (!isSupportedLengthUnit(fromUnit)) {
    throw new Error(
      `Unsupported source length unit: ${fromUnit}.`,
    );
  }

  if (!isSupportedLengthUnit(toUnit)) {
    throw new Error(
      `Unsupported target length unit: ${toUnit}.`,
    );
  }

  if (fromUnit === toUnit) {
    return value;
  }

  /*
   * Primero normaliza el valor a metros.
   * First normalizes the value to meters.
   */
  const valueInMeters =
    value * METERS_PER_UNIT[fromUnit];

  /*
   * Luego convierte los metros a la unidad destino.
   * Then converts meters into the target unit.
   */
  return valueInMeters / METERS_PER_UNIT[toUnit];
}