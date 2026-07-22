import {
  ELEVATION_REFERENCE_MODE,
  GEODETIC_SYSTEM_FAMILY,
  HEMISPHERE,
} from "../project/geographicReference.js";

const VALID_COORDINATE_UNITS = new Set(["m", "ft"]);
const VALID_ELEVATION_UNITS = new Set(["m", "ft"]);

const VALID_GEODETIC_SYSTEM_FAMILIES = new Set(
  Object.values(GEODETIC_SYSTEM_FAMILY),
);

const VALID_HEMISPHERES = new Set(Object.values(HEMISPHERE));

const VALID_ELEVATION_MODES = new Set(
  Object.values(ELEVATION_REFERENCE_MODE),
);

/**
 * Verifica que un valor sea un número finito.
 * Checks whether a value is a finite number.
 */
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Verifica que un valor sea un texto no vacío.
 * Checks whether a value is a non-empty string.
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Agrega un error estructurado.
 * Adds a structured validation error.
 */
function addError(errors, code, field, message) {
  errors.push({
    code,
    field,
    message,
  });
}

/**
 * Valida la referencia geográfica de un proyecto.
 * Validates a project's geographic reference.
 */
export function validateGeographicReference(reference) {
  const errors = [];
  const warnings = [];

  if (!reference || typeof reference !== "object") {
    addError(
      errors,
      "INVALID_GEOGRAPHIC_REFERENCE",
      "geographicReference",
      "Geographic reference must be an object.",
    );

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  const {
    geodeticSystemFamily,
    crs,
    siteCenterLocation,
    verticalReference,
  } = reference;

  if (
    !VALID_GEODETIC_SYSTEM_FAMILIES.has(geodeticSystemFamily)
  ) {
    addError(
      errors,
      "INVALID_GEODETIC_SYSTEM_FAMILY",
      "geodeticSystemFamily",
      "Geodetic system family is invalid.",
    );
  }

  if (!crs || typeof crs !== "object") {
    addError(
      errors,
      "CRS_REQUIRED",
      "crs",
      "Coordinate Reference System is required.",
    );
  } else {
    if (!isNonEmptyString(crs.name)) {
      addError(
        errors,
        "CRS_NAME_REQUIRED",
        "crs.name",
        "CRS name is required.",
      );
    }

    if (!isNonEmptyString(crs.datumName)) {
      addError(
        errors,
        "CRS_DATUM_REQUIRED",
        "crs.datumName",
        "CRS datum name is required.",
      );
    }

    if (!VALID_COORDINATE_UNITS.has(crs.coordinateUnit)) {
      addError(
        errors,
        "INVALID_COORDINATE_UNIT",
        "crs.coordinateUnit",
        "Coordinate unit must be m or ft.",
      );
    }

    if (
      crs.hemisphere !== null &&
      !VALID_HEMISPHERES.has(crs.hemisphere)
    ) {
      addError(
        errors,
        "INVALID_HEMISPHERE",
        "crs.hemisphere",
        "Hemisphere must be north, south, or null.",
      );
    }

    if (crs.authority !== null && !isNonEmptyString(crs.authority)) {
      addError(
        errors,
        "INVALID_CRS_AUTHORITY",
        "crs.authority",
        "CRS authority must be a non-empty string or null.",
      );
    }

    if (crs.code !== null && !isNonEmptyString(crs.code)) {
      addError(
        errors,
        "INVALID_CRS_CODE",
        "crs.code",
        "CRS code must be a non-empty string or null.",
      );
    }

    if (crs.authority && !crs.code) {
      addError(
        errors,
        "CRS_CODE_REQUIRED",
        "crs.code",
        "CRS code is required when an authority is provided.",
      );
    }

    if (crs.code && !crs.authority) {
      addError(
        errors,
        "CRS_AUTHORITY_REQUIRED",
        "crs.authority",
        "CRS authority is required when a code is provided.",
      );
    }
  }

  if (
    !siteCenterLocation ||
    typeof siteCenterLocation !== "object"
  ) {
    addError(
      errors,
      "SITE_CENTER_REQUIRED",
      "siteCenterLocation",
      "Site center location is required.",
    );
  } else {
    if (!isFiniteNumber(siteCenterLocation.mapNorthing)) {
      addError(
        errors,
        "INVALID_MAP_NORTHING",
        "siteCenterLocation.mapNorthing",
        "Map Northing must be a finite number.",
      );
    }

    if (!isFiniteNumber(siteCenterLocation.mapEasting)) {
      addError(
        errors,
        "INVALID_MAP_EASTING",
        "siteCenterLocation.mapEasting",
        "Map Easting must be a finite number.",
      );
    }
  }

  if (
    !verticalReference ||
    typeof verticalReference !== "object"
  ) {
    addError(
      errors,
      "VERTICAL_REFERENCE_REQUIRED",
      "verticalReference",
      "Vertical reference is required.",
    );
  } else {
    if (!isFiniteNumber(verticalReference.datumElevationAboveMsl)) {
      addError(
        errors,
        "INVALID_DATUM_ELEVATION",
        "verticalReference.datumElevationAboveMsl",
        "Datum elevation above MSL must be a finite number.",
      );
    }

    if (
      !VALID_ELEVATION_MODES.has(
        verticalReference.elevationReferenceMode,
      )
    ) {
      addError(
        errors,
        "INVALID_ELEVATION_REFERENCE_MODE",
        "verticalReference.elevationReferenceMode",
        "Elevation reference mode is invalid.",
      );
    }

    if (!VALID_ELEVATION_UNITS.has(verticalReference.unit)) {
      addError(
        errors,
        "INVALID_ELEVATION_UNIT",
        "verticalReference.unit",
        "Elevation unit must be m or ft.",
      );
    }

    if (
      verticalReference.elevationReferenceMode ===
      ELEVATION_REFERENCE_MODE.OFFSHORE_GROUND
    ) {
      if (
        !isFiniteNumber(
          verticalReference.offshoreGroundElevation,
        )
      ) {
        addError(
          errors,
          "INVALID_OFFSHORE_GROUND_ELEVATION",
          "verticalReference.offshoreGroundElevation",
          "Offshore ground elevation must be a finite number.",
        );
      }

      if (
        !isFiniteNumber(verticalReference.waterDepth) ||
        verticalReference.waterDepth < 0
      ) {
        addError(
          errors,
          "INVALID_WATER_DEPTH",
          "verticalReference.waterDepth",
          "Water depth must be a non-negative number.",
        );
      }
    }

    if (
      verticalReference.elevationReferenceMode ===
      ELEVATION_REFERENCE_MODE.SUBSEA_WELLHEAD
    ) {
      if (
        !isFiniteNumber(
          verticalReference.subseaWellheadElevation,
        )
      ) {
        addError(
          errors,
          "INVALID_SUBSEA_WELLHEAD_ELEVATION",
          "verticalReference.subseaWellheadElevation",
          "Subsea wellhead elevation must be a finite number.",
        );
      }

      if (
        !isFiniteNumber(verticalReference.wellheadDepth) ||
        verticalReference.wellheadDepth < 0
      ) {
        addError(
          errors,
          "INVALID_WELLHEAD_DEPTH",
          "verticalReference.wellheadDepth",
          "Wellhead depth must be a non-negative number.",
        );
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}