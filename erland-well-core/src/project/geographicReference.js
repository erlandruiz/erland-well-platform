/**
 * Familias de sistemas geodésicos disponibles.
 * Available geodetic system families.
 */
export const GEODETIC_SYSTEM_FAMILY = {
  FLAT_EARTH: "flat_earth",
  FLORIDA_FGDL: "florida_fgdl",
  FRENCH_COORDINATE_SYSTEMS: "french_coordinate_systems",
  GAUSS_KRUGER_PULKOVO_1942: "gauss_kruger_pulkovo_1942",
  GAUSS_KRUGER_3TM: "gauss_kruger_3tm",
  GAUSS_KRUGER_6TM: "gauss_kruger_6tm",
};

/**
 * Hemisferios disponibles.
 * Available hemispheres.
 */
export const HEMISPHERE = {
  NORTH: "north",
  SOUTH: "south",
};

/**
 * Modos de referencia de elevación.
 * Elevation reference modes.
 */
export const ELEVATION_REFERENCE_MODE = {
  DEFAULT_DATUM: "default_datum",
  OFFSHORE_GROUND: "offshore_ground",
  SUBSEA_WELLHEAD: "subsea_wellhead",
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
 * Crea la referencia geográfica inicial del proyecto.
 * Creates the initial geographic reference for the project.
 */
export function createGeographicReference({
  geodeticSystemFamily = GEODETIC_SYSTEM_FAMILY.FLAT_EARTH,

  crsName = "Local Flat Earth",
  authority = null,
  code = null,
  datumName = "WGS 84",
  projectionName = null,
  mapZone = null,
  hemisphere = null,
  coordinateUnit = "m",

  mapNorthing = 0,
  mapEasting = 0,

  datumElevationAboveMsl = 0,
  elevationUnit = "ft",
  elevationReferenceMode = ELEVATION_REFERENCE_MODE.DEFAULT_DATUM,
  offshoreGroundElevation = 0,
  waterDepth = 0,
  subseaWellheadElevation = 0,
  wellheadDepth = 0,
} = {}) {
  return {
    geodeticSystemFamily,

    crs: {
      name: normalizeOptionalText(crsName),
      authority: normalizeOptionalText(authority),
      code: normalizeOptionalText(code),
      datumName: normalizeOptionalText(datumName),
      projectionName: normalizeOptionalText(projectionName),
      zone: normalizeOptionalText(mapZone),
      hemisphere,
      coordinateUnit,
    },

    siteCenterLocation: {
      mapNorthing,
      mapEasting,
    },

    verticalReference: {
      datum: "Mean Sea Level",
      datumElevationAboveMsl,
      elevationReferenceMode,
      offshoreGroundElevation,
      waterDepth,
      subseaWellheadElevation,
      wellheadDepth,
      unit: elevationUnit,
    },
  };
}