import { validateSurveyAuditInformation } from "./surveyAuditInformationValidator.js";
import { validateSurveyProperties } from "./surveyPropertiesValidator.js";
import { validateSurveyTieOn } from "./surveyTieOnValidator.js";
import { validateSurveyValidationSettings } from "./surveyValidationSettingsValidator.js";

/**
 * Agrega el nombre de la sección al campo validado.
 * Adds the section name to the validated field.
 */
function prefixIssues(issues, section) {
  return issues.map((issue) => ({
    ...issue,
    field: issue.field
      ? `${section}.${issue.field}`
      : section,
  }));
}

/**
 * Valida la configuración completa de un survey.
 * Validates the complete survey configuration.
 */
export function validateSurveyConfiguration(configuration) {
  const errors = [];
  const warnings = [];

  if (!configuration || typeof configuration !== "object") {
    errors.push({
      code: "INVALID_SURVEY_CONFIGURATION",
      field: "surveyConfiguration",
      message: "Survey configuration must be an object.",
    });

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  const validators = [
    {
      section: "general",
      value: configuration.general,
      validate: validateSurveyProperties,
    },
    {
      section: "tieOn",
      value: configuration.tieOn,
      validate: validateSurveyTieOn,
    },
    {
      section: "validation",
      value: configuration.validation,
      validate: validateSurveyValidationSettings,
    },
    {
      section: "auditInformation",
      value: configuration.auditInformation,
      validate: validateSurveyAuditInformation,
    },
  ];

  for (const validator of validators) {
    const result = validator.validate(validator.value);

    errors.push(
      ...prefixIssues(result.errors, validator.section),
    );

    warnings.push(
      ...prefixIssues(result.warnings, validator.section),
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

// Este validador ejecuta conjuntamente:

// Survey Configuration
// ├── validateSurveyProperties()
// ├── validateSurveyTieOn()
// ├── validateSurveyValidationSettings()
// └── validateSurveyAuditInformation()

// Además, agrega la sección al campo de cada error. Por ejemplo:

// general.details.name
// tieOn.point.md
// validation.ranges.maximumInclination
// auditInformation.record.revision