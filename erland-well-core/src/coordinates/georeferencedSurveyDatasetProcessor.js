import { processSurveyDataset } from "../survey/surveyDatasetProcessor.js";

import { validateGeographicReference } from "../validation/geographicReferenceValidator.js";

import { calculateGlobalTrajectoryCoordinates } from "./globalTrajectoryCoordinates.js";

/**
 * Agrega un prefijo a los campos de validación.
 * Adds a prefix to validation fields.
 */
function prefixIssues(issues, prefix) {
  return issues.map((issue) => ({
    ...issue,
    field: issue.field ? `${prefix}.${issue.field}` : prefix,
  }));
}

/**
 * Convierte errores estructurados en un solo mensaje.
 * Converts structured errors into a single message.
 */
function createValidationErrorMessage(errors) {
  return errors.map((error) => `${error.field}: ${error.message}`).join(" | ");
}

/**
 * Procesa un Survey Dataset dentro de una referencia geográfica
 * y desde la ubicación real del pozo.
 *
 * Processes a Survey Dataset within a geographic reference
 * and from the actual well location.
 */
export function processGeoreferencedSurveyDataset(
  dataset,
  geographicReference,
  wellLocation,
  options = {},
) {
  /*
   * Valida primero el sistema de coordenadas del Site.
   * First validates the Site coordinate system.
   */
  const geographicValidation = validateGeographicReference(geographicReference);

  if (!geographicValidation.isValid) {
    const geographicErrors = prefixIssues(
      geographicValidation.errors,
      "geographicReference",
    );

    throw new Error(createValidationErrorMessage(geographicErrors));
  }

  /*
   * Valida y calcula la trayectoria local.
   * Validates and calculates the local trajectory.
   */
  const processedDataset = processSurveyDataset(dataset, options);

  /*
   * Usa el wellhead como origen de North y East.
   * Uses the wellhead as the origin of North and East.
   */
  const globalTrajectory = calculateGlobalTrajectoryCoordinates(
    processedDataset.trajectory,
    geographicReference,
    wellLocation,

    /*
     * Declara explícitamente la unidad interna
     * de la trayectoria procesada.
     *
     * Explicitly declares the internal unit
     * of the processed trajectory.
     */
    processedDataset.unitSettings.internal.lengthUnit,
  );

  const geographicWarnings = prefixIssues(
    geographicValidation.warnings,
    "geographicReference",
  );

  return {
    ...processedDataset,

    geographicReference,
    wellLocation,

    /*
     * Conserva coordenadas locales y agrega coordenadas globales.
     * Preserves local coordinates and adds global coordinates.
     */
    trajectory: globalTrajectory,

    validationWarnings: [
      ...processedDataset.validationWarnings,
      ...geographicWarnings,
    ],
  };
}

