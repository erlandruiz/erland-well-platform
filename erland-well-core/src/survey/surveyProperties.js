/**
 * Tipos de survey disponibles.
 * Available survey types.
 */
export const SURVEY_TYPE = {
  NORMAL: "normal",
  INCLINATION_ONLY: "inclination_only",
  INERTIAL_CALCULATED: "inertial_calculated",
  NORMAL_SAGD: "normal_sagd",
  INERTIAL: "inertial",
  INERTIAL_CALCULATED_SPLINE: "inertial_calculated_spline",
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
 * Crea las propiedades generales de un survey.
 * Creates the general properties of a survey.
 */
export function createSurveyProperties({
  name = "",
  description = "",
  company = "",
  engineer = "",

  startedAt = null,
  endedAt = null,

  surveyType = SURVEY_TYPE.NORMAL,
  surveyTool = null,

  isLocked = false,
  defaultBlankFieldsEnabled = true,
} = {}) {
  return {
    details: {
      name: normalizeOptionalText(name),
      description: normalizeOptionalText(description),
      company: normalizeOptionalText(company),
      engineer: normalizeOptionalText(engineer),
    },

    surveyDate: {
      startedAt: normalizeOptionalText(startedAt),
      endedAt: normalizeOptionalText(endedAt),
    },

    instrumentSelection: {
      surveyType,
      surveyTool,
    },

    settings: {
      isLocked: Boolean(isLocked),
      defaultBlankFieldsEnabled: Boolean(
        defaultBlankFieldsEnabled,
      ),
    },
  };
}