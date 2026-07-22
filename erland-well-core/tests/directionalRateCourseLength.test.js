import { describe, expect, it } from "vitest";

import {
  DIRECTIONAL_RATE_UNIT,
  LENGTH_UNIT,
} from "../src/constants/unitSystems.js";

import {
  getDirectionalRateCourseLength,
} from "../src/units/directionalRateCourseLength.js";

describe("Directional rate course length / Longitud de referencia de tasas direccionales", () => {
  it("devuelve 30 metros para el perfil SI / returns 30 meters for the SI profile", () => {
    const result =
      getDirectionalRateCourseLength(
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_30_METERS,
      );

    expect(result).toBe(30);
  });

  it("convierte 100 pies internacionales a metros / converts 100 international feet to meters", () => {
    const result =
      getDirectionalRateCourseLength(
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_FEET,
      );

    expect(result).toBeCloseTo(
      30.48,
      15,
    );
  });

  it("convierte 100 US Survey Feet a metros / converts 100 US Survey Feet to meters", () => {
    const result =
      getDirectionalRateCourseLength(
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_US_SURVEY_FEET,
      );

    const expectedMeters =
      100 * (1200 / 3937);

    expect(result).toBeCloseTo(
      expectedMeters,
      15,
    );
  });

  it("permite obtener la longitud en otra unidad compatible / returns the length in another supported unit", () => {
    const apiCourseLengthInFeet =
      getDirectionalRateCourseLength(
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_FEET,

        LENGTH_UNIT.INTERNATIONAL_FEET,
      );

    expect(apiCourseLengthInFeet).toBe(100);

    const siCourseLengthInFeet =
      getDirectionalRateCourseLength(
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_30_METERS,

        LENGTH_UNIT.INTERNATIONAL_FEET,
      );

    expect(siCourseLengthInFeet).toBeCloseTo(
      30 / 0.3048,
      12,
    );
  });

  it("rechaza una unidad de tasa direccional desconocida / rejects an unknown directional rate unit", () => {
    expect(() =>
      getDirectionalRateCourseLength(
        "degrees_per_yard",
      ),
    ).toThrow(
      "Unsupported directional rate unit: degrees_per_yard.",
    );
  });
});