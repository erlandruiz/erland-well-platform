/**
 * Nombres comunes para el datum del survey.
 * Common survey datum names.
 */
export const SURVEY_DATUM_TYPE = {
  WELLHEAD: "wellhead",
  GROUND_LEVEL: "ground_level",
  ROTARY_KELLY_BUSHING: "rotary_kelly_bushing",
  RIG_FLOOR: "rig_floor",
  DRILLING_FLOOR: "drilling_floor",
  MEAN_SEA_LEVEL: "mean_sea_level",
  USER_DEFINED: "user_defined",
};

/**
 * Normaliza un texto opcional.
 * Normalizes an optional text value.
 */
function normalizeOptionalText(value) {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : null;
}

/**
 * Crea la ubicación geográfica y vertical de un pozo.
 * Creates the geographic and vertical location of a well.
 */
export function createWellLocation({
  wellheadNorthing = 0,
  wellheadEasting = 0,
  coordinateUnit = "m",

  groundLevelElevation = null,
  wellheadElevation = null,

  surveyDatumType = SURVEY_DATUM_TYPE.WELLHEAD,
  surveyDatumName = "Wellhead",
  surveyDatumElevationAboveMsl = 0,

  elevationUnit = "ft",
} = {}) {
  return {
    wellhead: {
      mapNorthing: wellheadNorthing,
      mapEasting: wellheadEasting,
      coordinateUnit,
    },

    elevations: {
      groundLevel: groundLevelElevation,
      wellhead: wellheadElevation,

      surveyDatum: {
        type: surveyDatumType,
        name: normalizeOptionalText(surveyDatumName),
        elevationAboveMsl:
          surveyDatumElevationAboveMsl,
      },

      unit: elevationUnit,
    },
  };
}


// Well Location
// ├── Wellhead
// │   ├── Map Northing
// │   ├── Map Easting
// │   └── Coordinate Unit
// │
// └── Elevations
//     ├── Ground Level
//     ├── Wellhead Elevation
//     ├── Survey Datum
//     │   ├── Type
//     │   ├── Name
//     │   └── Elevation Above MSL
//     └── Elevation Unit