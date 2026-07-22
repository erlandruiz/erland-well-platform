import { describe, expect, it } from "vitest";

import {
  DIRECTIONAL_RATE_UNIT,
  getUnitSystemProfile,
  LENGTH_UNIT,
  UNIT_SYSTEM,
} from "../src/constants/unitSystems.js";

describe("Unit systems / Sistemas de unidades", () => {
  it("crea el perfil SI con distancias métricas / creates the SI profile with metric distances", () => {
    const profile = getUnitSystemProfile(
      UNIT_SYSTEM.SI,
    );

    expect(profile.id).toBe(UNIT_SYSTEM.SI);
    expect(profile.label).toBe("SI");

    expect(profile.linear).toEqual({
      measuredDepth: LENGTH_UNIT.METERS,
      trueVerticalDepth: LENGTH_UNIT.METERS,
      displacement: LENGTH_UNIT.METERS,
      mapCoordinates: LENGTH_UNIT.METERS,
      elevation: LENGTH_UNIT.METERS,
    });

    expect(profile.directionalRates).toEqual({
      doglegSeverity:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,

      buildRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,

      turnRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,
    });
  });

  it("crea el perfil API con pies internacionales / creates the API profile with international feet", () => {
    const profile = getUnitSystemProfile(
      UNIT_SYSTEM.API,
    );

    expect(profile.linear).toEqual({
      measuredDepth:
        LENGTH_UNIT.INTERNATIONAL_FEET,

      trueVerticalDepth:
        LENGTH_UNIT.INTERNATIONAL_FEET,

      displacement:
        LENGTH_UNIT.INTERNATIONAL_FEET,

      mapCoordinates:
        LENGTH_UNIT.INTERNATIONAL_FEET,

      elevation:
        LENGTH_UNIT.INTERNATIONAL_FEET,
    });

    expect(profile.directionalRates).toEqual({
      doglegSeverity:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,

      buildRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,

      turnRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,
    });
  });

  it("crea el perfil API con US Survey Feet / creates the API US Survey Feet profile", () => {
    const profile = getUnitSystemProfile(
      UNIT_SYSTEM.API_US_SURVEY_FEET,
    );

    expect(profile.label).toBe(
      "API - US Survey Feet",
    );

    expect(profile.linear.measuredDepth).toBe(
      LENGTH_UNIT.US_SURVEY_FEET,
    );

    expect(profile.linear.mapCoordinates).toBe(
      LENGTH_UNIT.US_SURVEY_FEET,
    );

    expect(
      profile.directionalRates.doglegSeverity,
    ).toBe(
      DIRECTIONAL_RATE_UNIT
        .DEGREES_PER_100_US_SURVEY_FEET,
    );
  });

  it("crea Mixed API con distancias métricas y tasas por 100 ft / creates Mixed API with metric distances and rates per 100 ft", () => {
    const profile = getUnitSystemProfile(
      UNIT_SYSTEM.MIXED_API,
    );

    expect(profile.label).toBe("Mixed API");

    expect(profile.linear).toEqual({
      measuredDepth: LENGTH_UNIT.METERS,
      trueVerticalDepth: LENGTH_UNIT.METERS,
      displacement: LENGTH_UNIT.METERS,
      mapCoordinates: LENGTH_UNIT.METERS,
      elevation: LENGTH_UNIT.METERS,
    });

    expect(profile.directionalRates).toEqual({
      doglegSeverity:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,

      buildRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,

      turnRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,
    });
  });

  it("devuelve una copia independiente del perfil / returns an independent profile copy", () => {
    const firstProfile = getUnitSystemProfile(
      UNIT_SYSTEM.SI,
    );

    firstProfile.linear.measuredDepth =
      LENGTH_UNIT.INTERNATIONAL_FEET;

    firstProfile.directionalRates.doglegSeverity =
      DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET;

    const secondProfile = getUnitSystemProfile(
      UNIT_SYSTEM.SI,
    );

    expect(
      secondProfile.linear.measuredDepth,
    ).toBe(LENGTH_UNIT.METERS);

    expect(
      secondProfile.directionalRates.doglegSeverity,
    ).toBe(
      DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,
    );
  });

  it("rechaza un sistema de unidades desconocido / rejects an unknown unit system", () => {
    expect(() =>
      getUnitSystemProfile("unknown"),
    ).toThrow(
      "Unsupported unit system: unknown.",
    );
  });
});