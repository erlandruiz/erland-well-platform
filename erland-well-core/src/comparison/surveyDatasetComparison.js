import {
  SURVEY_DATASET_TYPE,
} from "../survey/surveyDataset.js";

import {
  processSurveyDataset,
} from "../survey/surveyDatasetProcessor.js";

import {
  comparePlannedActualByInterpolatedMd,
} from "./plannedActualComparison.js";

/**
 * Verifica que un valor sea un objeto.
 * Checks whether a value is an object.
 */
function isObject(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

/**
 * Compara un Survey Dataset Planned contra uno Actual.
 * Compares a Planned Survey Dataset against an Actual one.
 */
export function compareSurveyDatasets(
  plannedDataset,
  actualDataset,
  options = {},
) {
  const {
    plannedProcessingOptions = {},
    actualProcessingOptions = {},
    comparisonOptions = {},
  } = options;

  if (!isObject(plannedDataset)) {
    throw new Error(
      "Planned survey dataset must be an object.",
    );
  }

  if (!isObject(actualDataset)) {
    throw new Error(
      "Actual survey dataset must be an object.",
    );
  }

  if (
    plannedDataset.type !==
    SURVEY_DATASET_TYPE.PLANNED
  ) {
    throw new Error(
      "The planned dataset must use the planned type.",
    );
  }

  if (
    actualDataset.type !==
    SURVEY_DATASET_TYPE.ACTUAL
  ) {
    throw new Error(
      "The actual dataset must use the actual type.",
    );
  }

  if (
    plannedDataset.wellboreId &&
    actualDataset.wellboreId &&
    plannedDataset.wellboreId !==
      actualDataset.wellboreId
  ) {
    throw new Error(
      "Planned and Actual datasets must belong to the same wellbore.",
    );
  }

  /*
   * Calcula ambas trayectorias con Minimum Curvature.
   * Calculates both trajectories with Minimum Curvature.
   */
  const processedPlanned = processSurveyDataset(
    plannedDataset,
    plannedProcessingOptions,
  );

  const processedActual = processSurveyDataset(
    actualDataset,
    actualProcessingOptions,
  );

  /*
   * Excluye el Tie-on sintético del listado Actual.
   * El Tie-on Planned se conserva para la interpolación.
   *
   * Excludes the synthetic Tie-on from the Actual list.
   * The Planned Tie-on is preserved for interpolation.
   */
  const actualTrajectory =
    processedActual.trajectory.filter(
      (station) => station.isTieOn !== true,
    );

  const comparison =
    comparePlannedActualByInterpolatedMd(
      processedPlanned.trajectory,
      actualTrajectory,
      comparisonOptions,
    );

  return {
    plannedDataset: processedPlanned,
    actualDataset: processedActual,

    matched: comparison.matched,
    unmatchedActual: comparison.unmatchedActual,
  };
}

// Este módulo realizará el flujo:

// Planned Dataset ──► Minimum Curvature ──┐
//                                        ├──► Interpolación por MD
// Actual Dataset ───► Minimum Curvature ──┘         │
//                                                   ▼
//                                        Deltas Planned vs Actual

// También evita comparar accidentalmente datasets de distintos Wellbore y no presenta como medición real un Tie-on agregado automáticamente.