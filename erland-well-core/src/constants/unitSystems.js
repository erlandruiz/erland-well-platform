/**
 * Unidades lineales disponibles.
 * Available linear units.
 */
export const LENGTH_UNIT = {
  METERS: "m",
  INTERNATIONAL_FEET: "ft",
  US_SURVEY_FEET: "us_survey_ft",
};

/**
 * Unidades disponibles para tasas direccionales.
 * Available directional rate units.
 */
export const DIRECTIONAL_RATE_UNIT = {
  DEGREES_PER_30_METERS: "deg_per_30_m",
  DEGREES_PER_100_FEET: "deg_per_100_ft",
  DEGREES_PER_100_US_SURVEY_FEET:
    "deg_per_100_us_survey_ft",
};

/**
 * Sistemas de unidades disponibles en el software.
 * Unit systems available in the software.
 */
export const UNIT_SYSTEM = {
  SI: "si",
  API: "api",
  API_US_SURVEY_FEET: "api_us_survey_feet",
  MIXED_API: "mixed_api",
};

/**
 * Perfiles de presentación de unidades.
 * Unit display profiles.
 *
 * IMPORTANTE / IMPORTANT:
 * Este catálogo define cómo se muestran los valores.
 * No realiza conversiones numéricas.
 *
 * This catalog defines how values are displayed.
 * It does not perform numeric conversions.
 */
const UNIT_SYSTEM_PROFILES = {
  [UNIT_SYSTEM.SI]: {
    id: UNIT_SYSTEM.SI,
    label: "SI",

    linear: {
      measuredDepth: LENGTH_UNIT.METERS,
      trueVerticalDepth: LENGTH_UNIT.METERS,
      displacement: LENGTH_UNIT.METERS,
      mapCoordinates: LENGTH_UNIT.METERS,
      elevation: LENGTH_UNIT.METERS,
    },

    directionalRates: {
      doglegSeverity:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,

      buildRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,

      turnRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_30_METERS,
    },
  },

  [UNIT_SYSTEM.API]: {
    id: UNIT_SYSTEM.API,
    label: "API",

    linear: {
      measuredDepth: LENGTH_UNIT.INTERNATIONAL_FEET,
      trueVerticalDepth: LENGTH_UNIT.INTERNATIONAL_FEET,
      displacement: LENGTH_UNIT.INTERNATIONAL_FEET,
      mapCoordinates: LENGTH_UNIT.INTERNATIONAL_FEET,
      elevation: LENGTH_UNIT.INTERNATIONAL_FEET,
    },

    directionalRates: {
      doglegSeverity:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,

      buildRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,

      turnRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,
    },
  },

  [UNIT_SYSTEM.API_US_SURVEY_FEET]: {
    id: UNIT_SYSTEM.API_US_SURVEY_FEET,
    label: "API - US Survey Feet",

    linear: {
      measuredDepth: LENGTH_UNIT.US_SURVEY_FEET,
      trueVerticalDepth: LENGTH_UNIT.US_SURVEY_FEET,
      displacement: LENGTH_UNIT.US_SURVEY_FEET,
      mapCoordinates: LENGTH_UNIT.US_SURVEY_FEET,
      elevation: LENGTH_UNIT.US_SURVEY_FEET,
    },

    directionalRates: {
      doglegSeverity:
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_US_SURVEY_FEET,

      buildRate:
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_US_SURVEY_FEET,

      turnRate:
        DIRECTIONAL_RATE_UNIT
          .DEGREES_PER_100_US_SURVEY_FEET,
    },
  },

  [UNIT_SYSTEM.MIXED_API]: {
    id: UNIT_SYSTEM.MIXED_API,
    label: "Mixed API",

    /*
     * Todas las distancias se muestran en metros.
     * All distances are displayed in meters.
     */
    linear: {
      measuredDepth: LENGTH_UNIT.METERS,
      trueVerticalDepth: LENGTH_UNIT.METERS,
      displacement: LENGTH_UNIT.METERS,
      mapCoordinates: LENGTH_UNIT.METERS,
      elevation: LENGTH_UNIT.METERS,
    },

    /*
     * DLS, Build y Turn se muestran por 100 ft.
     * DLS, Build and Turn are displayed per 100 ft.
     */
    directionalRates: {
      doglegSeverity:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,

      buildRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,

      turnRate:
        DIRECTIONAL_RATE_UNIT.DEGREES_PER_100_FEET,
    },
  },
};

/**
 * Obtiene un perfil de unidades sin exponer
 * el objeto interno para modificación.
 *
 * Returns a unit profile without exposing
 * the internal object for mutation.
 */
export function getUnitSystemProfile(
  unitSystem = UNIT_SYSTEM.SI,
) {
  const profile = UNIT_SYSTEM_PROFILES[unitSystem];

  if (!profile) {
    throw new Error(
      `Unsupported unit system: ${unitSystem}.`,
    );
  }

  return {
    id: profile.id,
    label: profile.label,

    linear: {
      ...profile.linear,
    },

    directionalRates: {
      ...profile.directionalRates,
    },
  };
}

// La estructura representa exactamente el selector:

// Units ▼
// ├── SI
// ├── API
// ├── API - US Survey Feet
// └── Mixed API

// Y para Mixed API queda:

// MD, TVD, North, East, elevaciones: metros

// DLS:        °/100 ft
// Build Rate: °/100 ft
// Turn Rate:  °/100 ft