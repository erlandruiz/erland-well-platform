/**
 * Crea la configuración de validación de un survey.
 * Creates the validation settings for a survey.
 */
export function createSurveyValidationSettings({
  requireStrictMdIncrease = true,
  requireStrictDateTimeIncrease = true,
  allowDuplicateMd = false,

  minimumInclination = 0,
  maximumInclination = 180,
  normalizeAzimuth = true,

  maximumSurveyInterval = null,
  maximumDlsWarning = null,

  requireSurveyTool = true,
  requireTieOn = true,
  validateCoordinateSystem = true,
  validateElevationReference = true,
  validateMagneticReference = false,

  blockCalculationOnErrors = true,
  showWarnings = true,
} = {}) {
  return {
    sequence: {
      requireStrictMdIncrease: Boolean(requireStrictMdIncrease),
      requireStrictDateTimeIncrease: Boolean(
        requireStrictDateTimeIncrease,
      ),
      allowDuplicateMd: Boolean(allowDuplicateMd),
    },

    ranges: {
      minimumInclination,
      maximumInclination,
      normalizeAzimuth: Boolean(normalizeAzimuth),
    },

    limits: {
      maximumSurveyInterval,
      maximumDlsWarning,
    },

    requirements: {
      requireSurveyTool: Boolean(requireSurveyTool),
      requireTieOn: Boolean(requireTieOn),
      validateCoordinateSystem: Boolean(
        validateCoordinateSystem,
      ),
      validateElevationReference: Boolean(
        validateElevationReference,
      ),
      validateMagneticReference: Boolean(
        validateMagneticReference,
      ),
    },

    behavior: {
      blockCalculationOnErrors: Boolean(
        blockCalculationOnErrors,
      ),
      showWarnings: Boolean(showWarnings),
    },
  };
}