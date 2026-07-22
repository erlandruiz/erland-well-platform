import {
  LENGTH_UNIT,
} from "../constants/unitSystems.js";

import {
  convertLength,
  isSupportedLengthUnit,
} from "../units/lengthConversion.js";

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
 * Calcula las coordenadas globales de una trayectoria.
 * Calculates the global coordinates of a trajectory.
 *
 * La trayectoria procesada normalmente está en metros internos.
 * Antes de sumar North y East al wellhead, estos valores
 * se convierten a la unidad utilizada por el CRS.
 *
 * The processed trajectory is normally in internal meters.
 * Before adding North and East to the wellhead, these values
 * are converted into the unit used by the CRS.
 */
export function calculateGlobalTrajectoryCoordinates(
  trajectory,
  geographicReference,
  wellLocation,
  trajectoryLengthUnit = LENGTH_UNIT.METERS,
) {
  if (!Array.isArray(trajectory)) {
    throw new Error(
      "Trajectory must be an array.",
    );
  }

  if (!isObject(geographicReference)) {
    throw new Error(
      "Geographic reference must be an object.",
    );
  }

  if (!isObject(wellLocation)) {
    throw new Error(
      "Well location must be an object.",
    );
  }

  if (
    !isSupportedLengthUnit(
      trajectoryLengthUnit,
    )
  ) {
    throw new Error(
      `Unsupported trajectory length unit: ${trajectoryLengthUnit}.`,
    );
  }

  const coordinateReferenceSystem =
    geographicReference.crs;

  const coordinateUnit =
    coordinateReferenceSystem?.coordinateUnit;

  if (
    !isObject(coordinateReferenceSystem) ||
    !isSupportedLengthUnit(coordinateUnit)
  ) {
    throw new Error(
      "Geographic reference must contain a valid CRS coordinate unit.",
    );
  }

  const wellhead = wellLocation.wellhead;

  if (
    !isObject(wellhead) ||
    !isFiniteNumber(wellhead.mapNorthing) ||
    !isFiniteNumber(wellhead.mapEasting)
  ) {
    throw new Error(
      "Well location must contain valid wellhead coordinates.",
    );
  }

  if (
    !isSupportedLengthUnit(
      wellhead.coordinateUnit,
    )
  ) {
    throw new Error(
      "Well location must contain a valid wellhead coordinate unit.",
    );
  }

  if (
    wellhead.coordinateUnit !== coordinateUnit
  ) {
    throw new Error(
      "Wellhead coordinate unit must match the geographic reference coordinate unit.",
    );
  }

  const elevations = wellLocation.elevations;

  if (
    !isObject(elevations) ||
    !isSupportedLengthUnit(elevations.unit)
  ) {
    throw new Error(
      "Well location must contain a valid elevation unit.",
    );
  }

  const surveyDatum = elevations.surveyDatum;

  if (
    !isObject(surveyDatum) ||
    !isFiniteNumber(
      surveyDatum.elevationAboveMsl,
    )
  ) {
    throw new Error(
      "Well location must contain a valid survey datum elevation above MSL.",
    );
  }

  return trajectory.map((station, index) => {
    if (!isObject(station)) {
      throw new Error(
        `Trajectory station at index ${index} must be an object.`,
      );
    }

    if (
      !isFiniteNumber(station.north) ||
      !isFiniteNumber(station.east) ||
      !isFiniteNumber(station.tvd)
    ) {
      throw new Error(
        `Trajectory station at index ${index} must contain valid North, East and TVD values.`,
      );
    }

    /*
     * Convierte los desplazamientos internos
     * a la unidad horizontal del CRS.
     *
     * Converts internal offsets into
     * the horizontal CRS unit.
     */
    const northInCoordinateUnit =
      convertLength(
        station.north,
        trajectoryLengthUnit,
        coordinateUnit,
      );

    const eastInCoordinateUnit =
      convertLength(
        station.east,
        trajectoryLengthUnit,
        coordinateUnit,
      );

    /*
     * Convierte TVD a la unidad vertical del pozo.
     * Converts TVD into the well vertical unit.
     */
    const tvdInElevationUnit =
      convertLength(
        station.tvd,
        trajectoryLengthUnit,
        elevations.unit,
      );

    return {
      ...station,

      mapNorthing:
        wellhead.mapNorthing +
        northInCoordinateUnit,

      mapEasting:
        wellhead.mapEasting +
        eastInCoordinateUnit,

      elevationMsl:
        surveyDatum.elevationAboveMsl -
        tvdInElevationUnit,
    };
  });
}

// Ahora la función puede manejar correctamente ejemplos como:

// Trayectoria interna:       metros
// CRS y wellhead:            US Survey Feet
// Elevaciones:               pies internacionales

// Cada valor se convierte antes de sumarse o restarse.