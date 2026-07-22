import {
  getUnitSystemProfile,
  UNIT_SYSTEM,
} from "../constants/unitSystems.js";

import {
  convertDirectionalRate,
} from "./directionalRateConversion.js";

import {
  convertLength,
  isSupportedLengthUnit,
} from "./lengthConversion.js";

/**
 * Campos expresados como profundidad medida.
 * Fields expressed as measured depth.
 */
const MEASURED_DEPTH_FIELDS = [
  "md",
  "deltaMd",
];

/**
 * Campos expresados como profundidad vertical.
 * Fields expressed as vertical depth.
 */
const TRUE_VERTICAL_DEPTH_FIELDS = [
  "tvd",
  "deltaTvd",
];

/**
 * Campos expresados como desplazamientos lineales.
 * Fields expressed as linear displacements.
 */
const DISPLACEMENT_FIELDS = [
  "north",
  "deltaNorth",
  "east",
  "deltaEast",
  "verticalSection",
  "closureDistance",
];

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
 * Convierte un campo lineal opcional.
 * Converts an optional linear field.
 */
function convertOptionalLength(
  value,
  fromUnit,
  toUnit,
) {
  if (value === null || value === undefined) {
    return value;
  }

  return convertLength(
    value,
    fromUnit,
    toUnit,
  );
}

/**
 * Convierte un campo lineal cuando existe.
 * Converts a linear field when it exists.
 */
function convertLengthField(
  targetStation,
  sourceStation,
  field,
  fromUnit,
  toUnit,
) {
  if (!Object.hasOwn(sourceStation, field)) {
    return;
  }

  targetStation[field] =
    convertOptionalLength(
      sourceStation[field],
      fromUnit,
      toUnit,
    );
}

/**
 * Convierte una tasa direccional cuando existe.
 * Converts a directional rate when it exists.
 */
function convertDirectionalRateField(
  targetStation,
  sourceStation,
  field,
  fromUnit,
  toUnit,
) {
  if (!Object.hasOwn(sourceStation, field)) {
    return;
  }

  const value = sourceStation[field];

  if (value === undefined) {
    targetStation[field] = undefined;
    return;
  }

  targetStation[field] =
    convertDirectionalRate(
      value,
      fromUnit,
      toUnit,
    );
}

/**
 * Crea una representación del Survey Dataset
 * preparada para mostrar en un sistema de unidades.
 *
 * Creates a Survey Dataset representation
 * prepared for display in a unit system.
 *
 * IMPORTANTE / IMPORTANT:
 * Esta función no modifica la trayectoria interna.
 * This function does not mutate the internal trajectory.
 */
export function createSurveyDatasetPresentation(
  processedDataset,
  unitSystem = UNIT_SYSTEM.SI,
) {
  if (!isObject(processedDataset)) {
    throw new Error(
      "Processed survey dataset must be an object.",
    );
  }

  if (!Array.isArray(processedDataset.trajectory)) {
    throw new Error(
      "Processed survey dataset must contain a trajectory array.",
    );
  }

  const internalLengthUnit =
    processedDataset.unitSettings
      ?.internal?.lengthUnit;

  if (
    !isSupportedLengthUnit(
      internalLengthUnit,
    )
  ) {
    throw new Error(
      "Processed survey dataset must contain a valid internal length unit.",
    );
  }

  const sourceDirectionalRateUnit =
    processedDataset.unitSettings
      ?.input?.directionalRateUnit;

  if (
    typeof sourceDirectionalRateUnit !==
      "string" ||
    !sourceDirectionalRateUnit
  ) {
    throw new Error(
      "Processed survey dataset must contain a valid directional rate unit.",
    );
  }

  const profile =
    getUnitSystemProfile(unitSystem);

  /*
   * Las coordenadas globales pueden estar en una unidad
   * diferente de la trayectoria interna.
   *
   * Global coordinates may use a unit different
   * from the internal trajectory unit.
   */
  const mapCoordinateSourceUnit =
    processedDataset.geographicReference
      ?.crs?.coordinateUnit ??
    internalLengthUnit;

  const elevationSourceUnit =
    processedDataset.wellLocation
      ?.elevations?.unit ??
    internalLengthUnit;

  if (
    !isSupportedLengthUnit(
      mapCoordinateSourceUnit,
    )
  ) {
    throw new Error(
      "Processed survey dataset contains an invalid map coordinate unit.",
    );
  }

  if (
    !isSupportedLengthUnit(
      elevationSourceUnit,
    )
  ) {
    throw new Error(
      "Processed survey dataset contains an invalid elevation unit.",
    );
  }

  const trajectory =
    processedDataset.trajectory.map(
      (station, index) => {
        if (!isObject(station)) {
          throw new Error(
            `Trajectory station at index ${index} must be an object.`,
          );
        }

        const displayedStation = {
          ...station,
        };

        for (
          const field of MEASURED_DEPTH_FIELDS
        ) {
          convertLengthField(
            displayedStation,
            station,
            field,
            internalLengthUnit,
            profile.linear.measuredDepth,
          );
        }

        for (
          const field of
            TRUE_VERTICAL_DEPTH_FIELDS
        ) {
          convertLengthField(
            displayedStation,
            station,
            field,
            internalLengthUnit,
            profile.linear.trueVerticalDepth,
          );
        }

        for (
          const field of DISPLACEMENT_FIELDS
        ) {
          convertLengthField(
            displayedStation,
            station,
            field,
            internalLengthUnit,
            profile.linear.displacement,
          );
        }

        convertLengthField(
          displayedStation,
          station,
          "mapNorthing",
          mapCoordinateSourceUnit,
          profile.linear.mapCoordinates,
        );

        convertLengthField(
          displayedStation,
          station,
          "mapEasting",
          mapCoordinateSourceUnit,
          profile.linear.mapCoordinates,
        );

        convertLengthField(
          displayedStation,
          station,
          "elevationMsl",
          elevationSourceUnit,
          profile.linear.elevation,
        );

        convertDirectionalRateField(
          displayedStation,
          station,
          "dls",
          sourceDirectionalRateUnit,
          profile.directionalRates
            .doglegSeverity,
        );

        convertDirectionalRateField(
          displayedStation,
          station,
          "buildRate",
          sourceDirectionalRateUnit,
          profile.directionalRates
            .buildRate,
        );

        convertDirectionalRateField(
          displayedStation,
          station,
          "turnRate",
          sourceDirectionalRateUnit,
          profile.directionalRates
            .turnRate,
        );

        return displayedStation;
      },
    );

  return {
    datasetId: processedDataset.id,
    wellboreId: processedDataset.wellboreId,
    type: processedDataset.type,

    unitSystem: profile.id,
    units: profile,

    trajectory,
  };
}


// La trayectoria interna seguirá así:

// MD:       metros
// TVD:      metros
// North:    metros
// East:     metros

// Y la función generará una copia según el selector:

// createSurveyDatasetPresentation(
//   processedDataset,
//   UNIT_SYSTEM.API,
// );
// Resultado para mostrar:

// MD, TVD, North, East: ft
// DLS, Build, Turn:     °/100 ft

// Para Mixed API:

// MD, TVD, North, East: m
// DLS, Build, Turn:     °/100 ft