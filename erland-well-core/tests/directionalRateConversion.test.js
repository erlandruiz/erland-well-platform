import { describe, expect, it } from "vitest";

import {
  DIRECTIONAL_RATE_UNIT,
} from "../src/constants/unitSystems.js";

import {
  convertDirectionalRate,
} from "../src/units/directionalRateConversion.js";

describe("Directional rate conversion / Conversión de tasas direccionales", () => {
  it("convierte grados por 30 metros a grados por 100 pies / converts degrees per 30 meters to degrees per 100 feet", () => {
    const result = convertDirectionalRate(
      5,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_30_METERS,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_FEET,
    );

    /*
     * 5 × 30.48 / 30 = 5.08
     */
    expect(result).toBeCloseTo(5.08, 12);
  });

  it("convierte grados por 100 pies a grados por 30 metros / converts degrees per 100 feet to degrees per 30 meters", () => {
    const result = convertDirectionalRate(
      5.08,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_FEET,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_30_METERS,
    );

    expect(result).toBeCloseTo(5, 12);
  });

  it("convierte tasas de US Survey Feet usando su relación exacta / converts US Survey Feet rates using their exact relationship", () => {
    const result = convertDirectionalRate(
      5,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_US_SURVEY_FEET,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_FEET,
    );

    const internationalCourseLength = 30.48;

    const usSurveyCourseLength =
      100 * (1200 / 3937);

    const expected =
      5 *
      (internationalCourseLength /
        usSurveyCourseLength);

    expect(result).toBeCloseTo(
      expected,
      12,
    );
  });

  it("conserva la precisión en una conversión de ida y vuelta / preserves precision in a round-trip conversion", () => {
    const originalRate =
      3.123456789012345;

    const apiRate = convertDirectionalRate(
      originalRate,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_30_METERS,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_FEET,
    );

    const restoredRate =
      convertDirectionalRate(
        apiRate,
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_FEET,
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_30_METERS,
      );

    expect(restoredRate).toBeCloseTo(
      originalRate,
      12,
    );
  });

  it("devuelve el mismo valor cuando las unidades coinciden / returns the same value when units match", () => {
    const originalRate =
      2.987654321098765;

    const result = convertDirectionalRate(
      originalRate,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_FEET,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_FEET,
    );

    expect(result).toBe(originalRate);
  });

  it("conserva los valores null para tasas no calculadas / preserves null values for uncalculated rates", () => {
    const result = convertDirectionalRate(
      null,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_30_METERS,
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_FEET,
    );

    expect(result).toBeNull();
  });

  it("rechaza valores y unidades inválidas / rejects invalid values and units", () => {
    expect(() =>
      convertDirectionalRate(
        Number.NaN,
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_30_METERS,
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_FEET,
      ),
    ).toThrow(
      "Directional rate value must be a finite number or null.",
    );

    expect(() =>
      convertDirectionalRate(
        5,
        "degrees_per_yard",
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_FEET,
      ),
    ).toThrow(
      "Unsupported directional rate unit: degrees_per_yard.",
    );

    expect(() =>
      convertDirectionalRate(
        5,
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_30_METERS,
        "degrees_per_yard",
      ),
    ).toThrow(
      "Unsupported directional rate unit: degrees_per_yard.",
    );
  });
});