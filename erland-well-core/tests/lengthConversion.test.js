import { describe, expect, it } from "vitest";

import {
  LENGTH_UNIT,
} from "../src/constants/unitSystems.js";

import {
  convertLength,
  isSupportedLengthUnit,
  METERS_PER_INTERNATIONAL_FOOT,
  METERS_PER_US_SURVEY_FOOT,
} from "../src/units/lengthConversion.js";

describe("Length conversion / Conversión de longitudes", () => {
  it("convierte pies internacionales a metros / converts international feet to meters", () => {
    const result = convertLength(
      100,
      LENGTH_UNIT.INTERNATIONAL_FEET,
      LENGTH_UNIT.METERS,
    );

    expect(result).toBeCloseTo(30.48, 15);
    expect(METERS_PER_INTERNATIONAL_FOOT).toBe(
      0.3048,
    );
  });

  it("convierte metros a pies internacionales / converts meters to international feet", () => {
    const result = convertLength(
      30.48,
      LENGTH_UNIT.METERS,
      LENGTH_UNIT.INTERNATIONAL_FEET,
    );

    expect(result).toBeCloseTo(100, 12);
  });

  it("convierte US Survey Feet usando su relación exacta / converts US Survey Feet using its exact relationship", () => {
    const result = convertLength(
      100,
      LENGTH_UNIT.US_SURVEY_FEET,
      LENGTH_UNIT.METERS,
    );

    const expectedMeters =
      100 * (1200 / 3937);

    expect(result).toBeCloseTo(
      expectedMeters,
      15,
    );

    expect(METERS_PER_US_SURVEY_FOOT).toBe(
      1200 / 3937,
    );
  });

  it("distingue el pie internacional del US Survey Foot / distinguishes international feet from US Survey Feet", () => {
    const internationalFeetInMeters =
      convertLength(
        1_000_000,
        LENGTH_UNIT.INTERNATIONAL_FEET,
        LENGTH_UNIT.METERS,
      );

    const usSurveyFeetInMeters =
      convertLength(
        1_000_000,
        LENGTH_UNIT.US_SURVEY_FEET,
        LENGTH_UNIT.METERS,
      );

    expect(usSurveyFeetInMeters).not.toBe(
      internationalFeetInMeters,
    );

    expect(usSurveyFeetInMeters).toBeGreaterThan(
      internationalFeetInMeters,
    );
  });

  it("conserva la precisión en una conversión de ida y vuelta / preserves precision in a round-trip conversion", () => {
    const originalMeters =
      1234.56789012345;

    const feet = convertLength(
      originalMeters,
      LENGTH_UNIT.METERS,
      LENGTH_UNIT.INTERNATIONAL_FEET,
    );

    const restoredMeters = convertLength(
      feet,
      LENGTH_UNIT.INTERNATIONAL_FEET,
      LENGTH_UNIT.METERS,
    );

    expect(restoredMeters).toBeCloseTo(
      originalMeters,
      12,
    );
  });

  it("devuelve el mismo valor cuando las unidades coinciden / returns the same value when units match", () => {
    const originalValue =
      987.654321098765;

    const result = convertLength(
      originalValue,
      LENGTH_UNIT.METERS,
      LENGTH_UNIT.METERS,
    );

    expect(result).toBe(originalValue);
  });

  it("identifica las unidades de longitud compatibles / identifies supported length units", () => {
    expect(
      isSupportedLengthUnit(
        LENGTH_UNIT.METERS,
      ),
    ).toBe(true);

    expect(
      isSupportedLengthUnit(
        LENGTH_UNIT.INTERNATIONAL_FEET,
      ),
    ).toBe(true);

    expect(
      isSupportedLengthUnit(
        LENGTH_UNIT.US_SURVEY_FEET,
      ),
    ).toBe(true);

    expect(
      isSupportedLengthUnit("yards"),
    ).toBe(false);
  });

  it("rechaza valores y unidades inválidas / rejects invalid values and units", () => {
    expect(() =>
      convertLength(
        Number.NaN,
        LENGTH_UNIT.METERS,
        LENGTH_UNIT.INTERNATIONAL_FEET,
      ),
    ).toThrow(
      "Length value must be a finite number.",
    );

    expect(() =>
      convertLength(
        100,
        "yards",
        LENGTH_UNIT.METERS,
      ),
    ).toThrow(
      "Unsupported source length unit: yards.",
    );

    expect(() =>
      convertLength(
        100,
        LENGTH_UNIT.METERS,
        "yards",
      ),
    ).toThrow(
      "Unsupported target length unit: yards.",
    );
  });
});