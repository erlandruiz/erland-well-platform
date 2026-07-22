/**
 * Categorías de herramientas de survey.
 * Survey tool categories.
 */
export const SURVEY_TOOL_CATEGORY = {
  GYRO: "gyro",
  INCLINATION_ONLY: "inclination_only",
  INERTIAL: "inertial",
  MAGNETIC: "magnetic",
  SPECIAL: "special",
  UNDEFINED: "undefined",
};

/**
 * Tipos de herramientas Gyro.
 * Gyro tool types.
 */
export const GYRO_TYPE = {
  CAMERA_BASED: "camera_based",
  CONTINUOUS: "continuous",
  CONTRACTOR: "contractor",
  GYRO_COMPASS: "gyro_compass",
  GYRO_MWD: "gyro_mwd",
  HYBRID: "hybrid",
  INERTIAL_GUIDANCE: "inertial_guidance",
};

/**
 * Contratistas disponibles.
 * Available contractors.
 */
export const SURVEY_TOOL_CONTRACTOR = {
  BHI: "bhi",
  GYRODATA: "gyrodata",
  OTHER: "other",
  SDI: "sdi",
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
 * Crea una herramienta de survey.
 * Creates a survey tool.
 */
export function createSurveyTool({
  category = SURVEY_TOOL_CATEGORY.UNDEFINED,
  gyroType = null,
  contractor = null,

  name = "",
  description = "",

  errorModelId = null,
  errorModelRevision = null,
} = {}) {
  return {
    category,
    gyroType,
    contractor,

    name: normalizeOptionalText(name),
    description: normalizeOptionalText(description),

    errorModel: {
      id: normalizeOptionalText(errorModelId),
      revision: normalizeOptionalText(errorModelRevision),
    },
  };
}