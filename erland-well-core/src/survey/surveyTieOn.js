/**
 * Modos disponibles para definir el punto Tie-on.
 * Available modes for defining the Tie-on point.
 */
export const TIE_ON_MODE = {
  USER_DEFINED: "user_defined",
  FROM_SURFACE: "from_surface",
  FROM_SURVEY: "from_survey",
};

/**
 * Referencias disponibles para las profundidades.
 * Available references for depth values.
 */
export const TIE_ON_DEPTH_REFERENCE = {
  MEAN_SEA_LEVEL: "mean_sea_level",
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
 * Crea la configuración Tie-on de un survey.
 * Creates the Tie-on configuration for a survey.
 */
export function createSurveyTieOn({
  mode = TIE_ON_MODE.FROM_SURFACE,

  depthReference = TIE_ON_DEPTH_REFERENCE.MEAN_SEA_LEVEL,

  sourceSurveyId = null,
  isDefinitive = false,

  md = 0,
  inc = 0,
  azi = 0,
  tvd = 0,
  north = 0,
  east = 0,
} = {}) {
  const tieOnPoint =
    mode === TIE_ON_MODE.FROM_SURFACE
      ? {
          md: 0,
          inc,
          azi: 0,
          tvd: 0,
          north: 0,
          east: 0,
        }
      : {
          md,
          inc,
          azi,
          tvd,
          north,
          east,
        };

  return {
    mode,
    depthReference,

    sourceSurvey: {
      id: normalizeOptionalText(sourceSurveyId),
      isDefinitive: Boolean(isDefinitive),
    },

    point: tieOnPoint,
  };
}