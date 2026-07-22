import { describe, expect, it } from "vitest";

import {
  createGeographicReference,
  ELEVATION_REFERENCE_MODE,
  GEODETIC_SYSTEM_FAMILY,
  HEMISPHERE,
} from "../src/project/geographicReference.js";

import { validateGeographicReference } from "../src/validation/geographicReferenceValidator.js";

describe("Geographic reference validator / Validador de referencia geográfica", () => {
  it("acepta una referencia geográfica y CRS válidos / accepts a valid geographic reference and CRS", () => {
    const reference = createGeographicReference({
      geodeticSystemFamily: GEODETIC_SYSTEM_FAMILY.FLAT_EARTH,

      crsName: "WGS 84 / UTM zone 17S",
      authority: "EPSG",
      code: "32717",
      datumName: "WGS 84",
      projectionName: "UTM",
      mapZone: "17",
      hemisphere: HEMISPHERE.SOUTH,
      coordinateUnit: "m",

      mapNorthing: 9450000,
      mapEasting: 500000,

      datumElevationAboveMsl: 25,
      elevationUnit: "ft",
    });

    const result = validateGeographicReference(reference);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("detecta campos geográficos obligatorios faltantes / detects missing required geographic fields", () => {
    const result = validateGeographicReference({});

    expect(result.isValid).toBe(false);

    expect(result.errors.map((error) => error.code)).toEqual(
      expect.arrayContaining([
        "INVALID_GEODETIC_SYSTEM_FAMILY",
        "CRS_REQUIRED",
        "SITE_CENTER_REQUIRED",
        "VERTICAL_REFERENCE_REQUIRED",
      ]),
    );
  });

  it("requiere un código cuando se indica una autoridad CRS / requires a code when a CRS authority is provided", () => {
    const reference = createGeographicReference({
      authority: "EPSG",
      code: null,
    });

    const result = validateGeographicReference(reference);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "CRS_CODE_REQUIRED",
      field: "crs.code",
      message: "CRS code is required when an authority is provided.",
    });
  });

  it("detecta una profundidad de agua negativa / detects a negative water depth", () => {
    const reference = createGeographicReference({
      elevationReferenceMode:
        ELEVATION_REFERENCE_MODE.OFFSHORE_GROUND,
      offshoreGroundElevation: -150,
      waterDepth: -150,
      elevationUnit: "ft",
    });

    const result = validateGeographicReference(reference);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "INVALID_WATER_DEPTH",
      field: "verticalReference.waterDepth",
      message: "Water depth must be a non-negative number.",
    });
  });

  it("detecta una profundidad de wellhead negativa / detects a negative wellhead depth", () => {
    const reference = createGeographicReference({
      elevationReferenceMode:
        ELEVATION_REFERENCE_MODE.SUBSEA_WELLHEAD,
      subseaWellheadElevation: -200,
      wellheadDepth: -200,
      elevationUnit: "ft",
    });

    const result = validateGeographicReference(reference);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "INVALID_WELLHEAD_DEPTH",
      field: "verticalReference.wellheadDepth",
      message: "Wellhead depth must be a non-negative number.",
    });
  });
});