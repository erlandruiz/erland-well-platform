import { describe, expect, it } from "vitest";

import {
  createGeographicReference,
  ELEVATION_REFERENCE_MODE,
  GEODETIC_SYSTEM_FAMILY,
  HEMISPHERE,
} from "../src/project/geographicReference.js";

describe("Geographic reference / Referencia geográfica", () => {
  it("crea una referencia geográfica con un CRS completo / creates a geographic reference with a complete CRS", () => {
    const geographicReference = createGeographicReference({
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

    expect(geographicReference.geodeticSystemFamily).toBe(
      GEODETIC_SYSTEM_FAMILY.FLAT_EARTH,
    );

    expect(geographicReference.crs).toEqual({
      name: "WGS 84 / UTM zone 17S",
      authority: "EPSG",
      code: "32717",
      datumName: "WGS 84",
      projectionName: "UTM",
      zone: "17",
      hemisphere: HEMISPHERE.SOUTH,
      coordinateUnit: "m",
    });

    expect(geographicReference.siteCenterLocation).toEqual({
      mapNorthing: 9450000,
      mapEasting: 500000,
    });

    expect(geographicReference.verticalReference.datum).toBe(
      "Mean Sea Level",
    );

    expect(
      geographicReference.verticalReference.datumElevationAboveMsl,
    ).toBe(25);

    expect(
      geographicReference.verticalReference.elevationReferenceMode,
    ).toBe(ELEVATION_REFERENCE_MODE.DEFAULT_DATUM);
  });

  it("permite configurar una referencia offshore / allows configuring an offshore reference", () => {
    const geographicReference = createGeographicReference({
      elevationReferenceMode:
        ELEVATION_REFERENCE_MODE.OFFSHORE_GROUND,
      offshoreGroundElevation: -150,
      waterDepth: 150,
      elevationUnit: "ft",
    });

    expect(
      geographicReference.verticalReference.elevationReferenceMode,
    ).toBe(ELEVATION_REFERENCE_MODE.OFFSHORE_GROUND);

    expect(
      geographicReference.verticalReference.offshoreGroundElevation,
    ).toBe(-150);

    expect(geographicReference.verticalReference.waterDepth).toBe(150);
    expect(geographicReference.verticalReference.unit).toBe("ft");
  });
});