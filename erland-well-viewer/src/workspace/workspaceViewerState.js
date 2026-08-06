/*
 * Crea una copia segura de una estación
 * conservando solamente los datos de entrada.
 *
 * Creates a safe station copy containing
 * only the original input data.
 */
function createRawSurveyStation(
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
 * Crea una copia independiente de una
 * trayectoria completa.
 *
 * Creates an independent copy
 * of a complete trajectory.
 */
function createRawSurveyTrajectory(
  surveys,
) {
  return surveys.map(
    (
      station,
    ) =>
      createRawSurveyStation(
        station,
      ),
  );
}

/*
 * Construye el viewerState que se enviará
 * a Erland Well API.
 *
 * Builds the viewerState that will be sent
 * to Erland Well API.
 *
 * Solamente conserva los campos persistentes:
 *
 * It keeps only persistent fields:
 *
 * - unitSystem;
 * - plannedSurveys;
 * - actualSurveys;
 * - verticalSectionDirection;
 * - trajectoryDisplayMode.
 */
export function createWorkspaceViewerState({
  unitSystem,
  plannedSurveys,
  actualSurveys,
  verticalSectionDirection,
  trajectoryDisplayMode,
}) {
  return {
    unitSystem,

    plannedSurveys:
      createRawSurveyTrajectory(
        plannedSurveys,
      ),

    actualSurveys:
      createRawSurveyTrajectory(
        actualSurveys,
      ),

    verticalSectionDirection,

    trajectoryDisplayMode,
  };
}

/*
 * Extrae el proyecto técnico desde un
 * Workspace recibido de la API.
 *
 * Extracts the technical project from
 * a Workspace received from the API.
 */
export function createViewerProjectFromWorkspace(
  workspace,
) {
  if (
    !workspace ||
    typeof workspace !==
      "object" ||
    !workspace.viewerState ||
    typeof workspace.viewerState !==
      "object"
  ) {
    throw new Error(
      "A valid API Workspace is required.",
    );
  }

  const {
    unitSystem,
    plannedSurveys,
    actualSurveys,
    verticalSectionDirection,
    trajectoryDisplayMode,
  } =
    workspace.viewerState;

  return {
    workspaceId:
      workspace.id,

    workspaceName:
      workspace.name,

    unitSystem,

    /*
     * Se crean copias para que React no modifique
     * accidentalmente el objeto de la respuesta.
     *
     * Copies are created so React does not
     * accidentally mutate the response object.
     */
    plannedSurveys:
      createRawSurveyTrajectory(
        plannedSurveys,
      ),

    actualSurveys:
      createRawSurveyTrajectory(
        actualSurveys,
      ),

    verticalSectionDirection,

    trajectoryDisplayMode,
  };
}

/*
 * Flujo de guardado:
 *
 * Save flow:
 *
 * Estado de React
 *       ↓
 * createWorkspaceViewerState()
 *       ↓
 * POST o PATCH
 *
 * Flujo de carga:
 *
 * Load flow:
 *
 * Workspace de la API
 *       ↓
 * createViewerProjectFromWorkspace()
 *       ↓
 * Estados de React
 */