import {
  calculateMinimumCurvature,
} from "../trajectory/minimumCurvature.js";

import {
  getDirectionalRateCourseLength,
} from "../units/directionalRateCourseLength.js";

import {
  convertLength,
} from "../units/lengthConversion.js";

import {
  validateSurveyDataset,
} from "../validation/surveyDatasetValidator.js";

/**
 * Tolerancia usada para comparar valores direccionales.
 * Tolerance used to compare directional values.
 */
const DIRECTIONAL_TOLERANCE = 1e-9;

/**
 * Verifica que dos números sean prácticamente iguales.
 * Checks whether two numbers are practically equal.
 */
function areNearlyEqual(
  firstValue,
  secondValue,
  tolerance = DIRECTIONAL_TOLERANCE,
) {
  return (
    Math.abs(firstValue - secondValue) <=
    tolerance
  );
}

/**
 * Convierte los errores estructurados en un solo mensaje.
 * Converts structured errors into a single message.
 */
function createValidationErrorMessage(errors) {
  return errors
    .map(
      (error) =>
        `${error.field}: ${error.message}`,
    )
    .join(" | ");
}

/**
 * Normaliza las estaciones a la unidad interna.
 * Normalizes stations into the internal unit.
 *
 * INC y AZI se conservan porque están expresados
 * en grados, no en unidades lineales.
 *
 * INC and AZI are preserved because they are
 * expressed in degrees, not linear units.
 */
function normalizeStationsToInternalUnit(
  stations,
  inputLengthUnit,
  internalLengthUnit,
) {
  return stations.map((station) => ({
    ...station,

    md: convertLength(
      station.md,
      inputLengthUnit,
      internalLengthUnit,
    ),
  }));
}

/**
 * Normaliza el Tie-on a la unidad interna.
 * Normalizes the Tie-on into the internal unit.
 */
function normalizeTieOnPointToInternalUnit(
  tieOnPoint,
  inputLengthUnit,
  internalLengthUnit,
) {
  return {
    ...tieOnPoint,

    md: convertLength(
      tieOnPoint.md,
      inputLengthUnit,
      internalLengthUnit,
    ),

    tvd: convertLength(
      tieOnPoint.tvd,
      inputLengthUnit,
      internalLengthUnit,
    ),

    north: convertLength(
      tieOnPoint.north,
      inputLengthUnit,
      internalLengthUnit,
    ),

    east: convertLength(
      tieOnPoint.east,
      inputLengthUnit,
      internalLengthUnit,
    ),
  };
}

/**
 * Construye las estaciones que utilizará Minimum Curvature.
 * Builds the stations used by Minimum Curvature.
 */
function buildCalculationStations(
  stations,
  tieOnPoint,
) {
  const firstStation = stations[0];

  if (
    firstStation.md <
    tieOnPoint.md - DIRECTIONAL_TOLERANCE
  ) {
    throw new Error(
      "The first survey station MD cannot be lower than the Tie-on MD.",
    );
  }

  /*
   * Cuando la primera estación comienza después del Tie-on,
   * agregamos el Tie-on como estación inicial del cálculo.
   *
   * When the first station starts after the Tie-on,
   * we add the Tie-on as the initial calculation station.
   */
  if (
    firstStation.md >
    tieOnPoint.md + DIRECTIONAL_TOLERANCE
  ) {
    return [
      {
        md: tieOnPoint.md,
        inc: tieOnPoint.inc,
        azi: tieOnPoint.azi,
        isTieOn: true,
      },

      ...stations,
    ];
  }

  /*
   * Si tienen el mismo MD, INC y AZI también deben coincidir.
   * If they have the same MD, INC and AZI must also match.
   */
  const inclinationMatches = areNearlyEqual(
    firstStation.inc,
    tieOnPoint.inc,
  );

  const azimuthMatches = areNearlyEqual(
    firstStation.azi,
    tieOnPoint.azi,
  );

  if (!inclinationMatches || !azimuthMatches) {
    throw new Error(
      "The first survey station must match the Tie-on inclination and azimuth when both use the same MD.",
    );
  }

  return stations;
}

/**
 * Procesa un Survey Dataset usando Minimum Curvature.
 * Processes a Survey Dataset using Minimum Curvature.
 */
export function processSurveyDataset(
  dataset,
  options = {},
) {
  const validationResult =
    validateSurveyDataset(dataset);

  if (!validationResult.isValid) {
    throw new Error(
      createValidationErrorMessage(
        validationResult.errors,
      ),
    );
  }

  const inputLengthUnit =
    dataset.unitSettings.input.lengthUnit;

  const internalLengthUnit =
    dataset.unitSettings.internal.lengthUnit;

  const directionalRateUnit =
    dataset.unitSettings.input
      .directionalRateUnit;

  /*
   * Convierte las estaciones originales a metros internos.
   * Converts original stations into internal meters.
   */
  const normalizedStations =
    normalizeStationsToInternalUnit(
      dataset.stations,
      inputLengthUnit,
      internalLengthUnit,
    );

  /*
   * Convierte MD, TVD, North y East del Tie-on.
   * Converts Tie-on MD, TVD, North and East.
   */
  const normalizedTieOnPoint =
    normalizeTieOnPointToInternalUnit(
      dataset.configuration.tieOn.point,
      inputLengthUnit,
      internalLengthUnit,
    );

  const calculationStations =
    buildCalculationStations(
      normalizedStations,
      normalizedTieOnPoint,
    );

  const {
    dlsCourseLength:
      requestedDlsCourseLength,

    ...minimumCurvatureOptions
  } = options;

  /*
   * Obtiene 30 m, 30.48 m o el equivalente
   * de 100 US Survey Feet según el perfil.
   *
   * Gets 30 m, 30.48 m, or the equivalent
   * of 100 US Survey Feet according to the profile.
   */
  const dlsCourseLength =
    requestedDlsCourseLength ??
    getDirectionalRateCourseLength(
      directionalRateUnit,
      internalLengthUnit,
    );

  const calculatedTrajectory =
    calculateMinimumCurvature(
      calculationStations,
      {
        ...minimumCurvatureOptions,

        dlsCourseLength,

        initialTvd:
          normalizedTieOnPoint.tvd,

        initialNorth:
          normalizedTieOnPoint.north,

        initialEast:
          normalizedTieOnPoint.east,
      },
    );

  /*
   * Conserva Date/Time y cualquier otro dato original,
   * pero MD y los resultados calculados quedan normalizados.
   *
   * Preserves Date/Time and any other original data,
   * while MD and calculated results remain normalized.
   */
  const trajectory =
    calculatedTrajectory.map(
      (calculatedStation, index) => ({
        ...calculationStations[index],
        ...calculatedStation,
      }),
    );

  return {
    ...dataset,

    /*
     * dataset.stations permanece en su unidad original.
     * dataset.stations remains in its original unit.
     */

    trajectory,

    validationWarnings:
      validationResult.warnings,
  };
}

// Para un survey API ingresado en pies:

// Estación original:
// MD = 100 ft

// dataset.stations:
// MD = 100 ft, sin modificación

// trajectory:
// MD = 30.48 m internos

// Las tasas seguirán expresándose según el perfil:

// API y Mixed API:
// DLS, Build y Turn → °/100 ft

// SI:
// DLS, Build y Turn → °/30 m