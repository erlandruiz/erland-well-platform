import { createSurveyProperties } from "./surveyProperties.js";
import { createSurveyTieOn } from "./surveyTieOn.js";
import { createSurveyValidationSettings } from "./surveyValidationSettings.js";
import { createSurveyAuditInformation } from "./surveyAuditInformation.js";

/**
 * Crea la configuración completa de un survey.
 * Creates the complete configuration of a survey.
 */
export function createSurveyConfiguration({
  general = null,
  tieOn = null,
  validation = null,
  auditInformation = null,
} = {}) {
  return {
    general: general ?? createSurveyProperties(),

    tieOn: tieOn ?? createSurveyTieOn(),

    validation:
      validation ?? createSurveyValidationSettings(),

    auditInformation:
      auditInformation ?? createSurveyAuditInformation(),
  };
}

// Survey Configuration
// ├── General
// ├── Tie-on
// ├── Validation
// └── Audit Information