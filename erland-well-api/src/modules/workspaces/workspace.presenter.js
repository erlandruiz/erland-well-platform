/*
 * Convierte una estación persistente
 * en información pública.
 *
 * Converts a persistent survey station
 * into public information.
 */
function createPublicSurveyStation(
  station,
) {
  return {
    md:
      station.md,

    inc:
      station.inc,

    azi:
      station.azi,

    dateTime:
      station.dateTime,
  };
}

/*
 * Convierte el estado persistente del Viewer
 * en información pública.
 *
 * Converts the persistent Viewer state
 * into public information.
 */
function createPublicViewerState(
  viewerState,
) {
  return {
    unitSystem:
      viewerState.unitSystem,

    plannedSurveys:
      viewerState.plannedSurveys.map(
        createPublicSurveyStation,
      ),

    actualSurveys:
      viewerState.actualSurveys.map(
        createPublicSurveyStation,
      ),

    verticalSectionDirection:
      viewerState
        .verticalSectionDirection,

    trajectoryDisplayMode:
      viewerState
        .trajectoryDisplayMode,
  };
}

/*
 * Convierte un documento persistente
 * en un Workspace público.
 *
 * Converts a persistent document
 * into a public Workspace.
 *
 * No expone los campos internos utilizados
 * para la eliminación lógica.
 *
 * It does not expose internal fields used
 * for soft deletion.
 */
export function createPublicWorkspace(
  workspace,
) {
  return {
    id:
      workspace._id.toString(),

    name:
      workspace.name,

    companyId:
      workspace.companyId.toString(),

    createdBy:
      workspace.createdBy.toString(),

    updatedBy:
      workspace.updatedBy.toString(),

    schemaVersion:
      workspace.schemaVersion,

    coreVersion:
      workspace.coreVersion,

    viewerState:
      createPublicViewerState(
        workspace.viewerState,
      ),

    createdAt:
      workspace.createdAt,

    updatedAt:
      workspace.updatedAt,
  };
}