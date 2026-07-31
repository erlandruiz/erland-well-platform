import { useEffect, useMemo, useState } from "react";
import {
  calculateTrajectoryWithVerticalSection,
  comparePlannedActualByInterpolatedMd,
} from "erland-well-core";

import Navbar from "./components/Navbar/Navbar";
import LoginForm from "./components/LoginForm/LoginForm";
import ViewTabs from "./components/ViewTabs/ViewTabs";
import { useApiHealth } from "./hooks/useApiHealth";
import { useAuthSession } from "./hooks/useAuthSession";

import PlannedActualInput from "./components/PlannedActualInput/PlannedActualInput";
import PlannedActualResults from "./components/PlannedActualResults/PlannedActualResults";
import TrajectoryDisplayMode from "./components/TrajectoryDisplayMode/TrajectoryDisplayMode";
import PlanView2D from "./components/PlanView2D/PlanView2D";
import VerticalView2D from "./components/VerticalView2D/VerticalView2D";
import WellPath3D from "./components/WellPath3D/WellPath3D";

import { DEMO_WELLS } from "./data/demoWells";

import { getUnitConfig } from "./config/units";

import {
  getInitialLanguage,
  getTranslations,
  saveLanguage,
} from "./i18n/translation";

import {
  getOrCreateWorkspaceId,
  getWorkspaceStorageKey,
} from "./workspace/workspaceIdentity";

import "./App.css";

const TRAJECTORY_DISPLAY_MODES = {
  PLANNED: "planned",
  ACTUAL: "actual",
  BOTH: "both",
};

/*
 * Carga el proyecto correspondiente a un
 * espacio de trabajo específico.
 *
 * Loads the project corresponding to a
 * specific workspace.
 */
function loadProjectFromStorage(workspaceStorageKey) {
  const savedProject = localStorage.getItem(workspaceStorageKey);

  if (!savedProject) {
    return createInitialProject();
  }

  try {
    return JSON.parse(savedProject);
  } catch {
    return createInitialProject();
  }
}

function getCurrentDateTimeLocal() {
  /*
   * Español:
   * Devuelve la fecha/hora actual con segundos en formato interno seguro.
   * Ejemplo: 2026-07-04T18:37:25
   *
   * English:
   * Returns the current date/time with seconds in a safe internal format.
   * Example: 2026-07-04T18:37:25
   */
  const now = new Date();
  const timezoneOffsetMs = now.getTimezoneOffset() * 60 * 1000;

  return new Date(now.getTime() - timezoneOffsetMs).toISOString().slice(0, 19);
}

function addSecondsToDateTimeLocal(dateTime, secondsToAdd) {
  const date = new Date(dateTime);
  date.setSeconds(date.getSeconds() + secondsToAdd);

  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000;

  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 19);
}

function subtractDaysFromDateTimeLocal(dateTime, daysToSubtract) {
  const date = new Date(dateTime);
  date.setDate(date.getDate() - daysToSubtract);

  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000;

  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 19);
}

function createInitialSurveys() {
  return [
    {
      md: 0.0,
      inc: 0.0,
      azi: 0.0,
      dateTime: getCurrentDateTimeLocal(),
    },
  ];
}

function createInitialProject() {
  return {
    unitSystem: "feet",
    plannedSurveys: createInitialSurveys(),
    actualSurveys: createInitialSurveys(),
    verticalSectionDirection: 0,
    trajectoryDisplayMode: TRAJECTORY_DISPLAY_MODES.BOTH,
  };
}

function normalizeSurveysDateTime(surveys) {
  /*
   * Español:
   * Compatibilidad con proyectos antiguos.
   * Si dateTime no tiene segundos, agregamos :00.
   *
   * English:
   * Compatibility with older projects.
   * If dateTime does not have seconds, we add :00.
   */
  return surveys.map((survey) => {
    const dateTime = survey.dateTime ?? "";

    return {
      ...survey,
      dateTime:
        dateTime && dateTime.length === 16 ? `${dateTime}:00` : dateTime,
    };
  });
}

function applyIncrementalDateTimesToDemoSurveys(
  surveys,
  startDateTime,
  intervalSeconds = 1,
) {
  /*
   * Español:
   * Para modelos demo usamos una fecha de un día antes,
   * y aumentamos segundos por estación.
   *
   * English:
   * For demo models, we use a date from one day before,
   * and increase seconds per station.
   */
  return surveys.map((survey, index) => ({
    ...survey,
    dateTime: addSecondsToDateTimeLocal(startDateTime, index * intervalSeconds),
  }));
}

function parseSurveyDateTimeToTimestamp(value) {
  if (!value) {
    return null;
  }

  const timestamp = new Date(value).getTime();

  return Number.isNaN(timestamp) ? NaN : timestamp;
}

function validateIncreasingDateTimes(surveys) {
  /*
   * Español:
   * Date / Time puede estar vacío.
   * Pero si se llena, debe aumentar estación por estación.
   *
   * English:
   * Date / Time can be empty.
   * But if filled, it must increase station by station.
   */
  let previousTimestamp = null;

  for (let index = 0; index < surveys.length; index += 1) {
    const station = surveys[index];

    if (!station.dateTime) {
      continue;
    }

    const currentTimestamp = parseSurveyDateTimeToTimestamp(station.dateTime);

    if (Number.isNaN(currentTimestamp)) {
      return `Date / Time inválido en estación ${index + 1}.`;
    }

    if (previousTimestamp !== null && currentTimestamp <= previousTimestamp) {
      return (
        `Date / Time debe aumentar en la estación ${index + 1}. ` +
        "La fecha/hora debe ser mayor que la estación anterior."
      );
    }

    previousTimestamp = currentTimestamp;
  }

  return null;
}

function calculateTrajectorySafely(
  surveys,
  dlsCourseLength,
  verticalSectionDirection,
) {
  try {
    const dateTimeError = validateIncreasingDateTimes(surveys);

    if (dateTimeError) {
      return {
        results: [],
        error: dateTimeError,
      };
    }

    /*
     * Español:
     * El core solo necesita MD, INC y AZI.
     * Date / Time se conserva en el viewer para cálculos futuros como ROP.
     *
     * English:
     * The core only needs MD, INC and AZI.
     * Date / Time is preserved in the viewer for future calculations like ROP.
     */
    const calculationSurveys = surveys.map(({ md, inc, azi }) => ({
      md,
      inc,
      azi,
    }));

    const calculatedResults = calculateTrajectoryWithVerticalSection(
      calculationSurveys,
      {
        dlsCourseLength,
        verticalSectionDirection,
      },
    );

    const results = calculatedResults.map((row, index) => ({
      ...row,
      dateTime: surveys[index]?.dateTime ?? "",
    }));

    return {
      results,
      error: null,
    };
  } catch (error) {
    return {
      results: [],
      error: error.message,
    };
  }
}

function App() {
  /*
   * Estado de conexión con Erland Well API.
   * Connection status with Erland Well API.
   */
  const {
    status: apiStatus,
    data: apiHealthData,
    refreshApiHealth,
  } = useApiHealth();

  /*
   * Estado de autenticación del usuario.
   * User authentication state.
   */
  const {
    status: authStatus,
    user: authUser,
    error: authError,
    isAuthenticated,
    signIn,
    signOut,
  } = useAuthSession();

  /*
   * Identificador permanente de esta pestaña
   * o espacio de trabajo.
   *
   * Permanent identifier for this tab
   * or workspace.
   */
  const [workspaceId] = useState(() => getOrCreateWorkspaceId());

  /*
   * Clave independiente utilizada para guardar
   * los datos técnicos de este workspace.
   *
   * Independent key used to save the technical
   * data of this workspace.
   */
  const workspaceStorageKey = useMemo(
    () => getWorkspaceStorageKey(workspaceId),
    [workspaceId],
  );

  /*
   * El proyecto se carga una sola vez cuando
   * se inicializa el workspace.
   *
   * The project is loaded once when
   * the workspace initializes.
   */
  const savedProject = useMemo(
    () => loadProjectFromStorage(workspaceStorageKey),
    [workspaceStorageKey],
  );

  const defaultProject = createInitialProject();

  /*
   * Compatibilidad con proyectos guardados antes de v0.4.0.
   * Compatibility with projects saved before v0.4.0.
   *
   * Antes guardábamos:
   * surveys
   *
   * Ahora guardaremos:
   * plannedSurveys
   * actualSurveys
   */
  const savedLegacySurveys =
    savedProject.surveys ?? defaultProject.actualSurveys;

  const [activeView, setActiveView] = useState("input");
  /*
   * Idioma visible de la aplicación.
   * Visible application language.
   *
   * Se inicializa desde localStorage o desde
   * el idioma preferido del navegador.
   *
   * It initializes from localStorage or from
   * the browser's preferred language.
   */
  const [language, setLanguage] = useState(() => getInitialLanguage());

  const [unitSystem, setUnitSystem] = useState(
    savedProject.unitSystem ?? defaultProject.unitSystem,
  );

  const [plannedSurveys, setPlannedSurveys] = useState(
    normalizeSurveysDateTime(savedProject.plannedSurveys ?? savedLegacySurveys),
  );

  const [actualSurveys, setActualSurveys] = useState(
    normalizeSurveysDateTime(savedProject.actualSurveys ?? savedLegacySurveys),
  );

  const [verticalSectionDirection, setVerticalSectionDirection] = useState(
    savedProject.verticalSectionDirection ??
      defaultProject.verticalSectionDirection,
  );

  const [trajectoryDisplayMode, setTrajectoryDisplayMode] = useState(
    savedProject.trajectoryDisplayMode ?? defaultProject.trajectoryDisplayMode,
  );

  const unitConfig = getUnitConfig(unitSystem);
  /*
   * Textos correspondientes al idioma seleccionado.
   * Texts corresponding to the selected language.
   */
  const translations = useMemo(() => getTranslations(language), [language]);

  const isUnitLocked = plannedSurveys.length > 1 || actualSurveys.length > 1;

  const plannedCalculation = useMemo(
    () =>
      calculateTrajectorySafely(
        plannedSurveys,
        unitConfig.dlsCourseLength,
        verticalSectionDirection,
      ),
    [plannedSurveys, unitConfig.dlsCourseLength, verticalSectionDirection],
  );

  const actualCalculation = useMemo(
    () =>
      calculateTrajectorySafely(
        actualSurveys,
        unitConfig.dlsCourseLength,
        verticalSectionDirection,
      ),
    [actualSurveys, unitConfig.dlsCourseLength, verticalSectionDirection],
  );

  const comparisonCalculation = useMemo(() => {
    if (plannedCalculation.error || actualCalculation.error) {
      return {
        comparison: null,
        error: plannedCalculation.error ?? actualCalculation.error,
      };
    }

    try {
      const comparison = comparePlannedActualByInterpolatedMd(
        plannedCalculation.results,
        actualCalculation.results,
      );

      return {
        comparison,
        error: null,
      };
    } catch (error) {
      return {
        comparison: null,
        error: error.message,
      };
    }
  }, [plannedCalculation, actualCalculation]);

  /*
   * Por ahora mantenemos las vistas existentes mostrando Actual Survey.
   * For now, existing views keep displaying the Actual Survey.
   */
  const calculation = actualCalculation;
  /*
   * Español:
   * Mostramos el selector de trayectoria en las vistas donde ya soportamos
   * Planned / Actual / Ambos.
   *
   * English:
   * We show the trajectory selector in the views that already support
   * Planned / Actual / Both.
   */

  const shouldShowTrajectoryDisplayMode =
    activeView === "plan" ||
    activeView === "vertical" ||
    activeView === "threeD";

  useEffect(() => {
    const projectToSave = {
      unitSystem,
      plannedSurveys,
      actualSurveys,
      verticalSectionDirection,
      trajectoryDisplayMode,
    };

    localStorage.setItem(workspaceStorageKey, JSON.stringify(projectToSave));
  }, [
    workspaceStorageKey,
    unitSystem,
    plannedSurveys,
    actualSurveys,
    verticalSectionDirection,
    trajectoryDisplayMode,
  ]);

  /*
   * Guarda la preferencia de idioma separada
   * de los datos técnicos del proyecto.
   *
   * Saves the language preference separately
   * from the project's technical data.
   */
  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  /*
   * Cambia el idioma visible del Viewer.
   * Changes the visible language of the Viewer.
   */
  function handleChangeLanguage(nextLanguage) {
    setLanguage(nextLanguage);
  }

  function handleChangeUnitSystem(nextUnitSystem) {
    if (isUnitLocked) {
      return;
    }

    setUnitSystem(nextUnitSystem);
  }

  function handleResetProject() {
    const confirmed = window.confirm(
      "¿Seguro que deseas crear un nuevo proyecto?\n\n" +
        "Se eliminarán todos los surveys ingresados.\n" +
        "Se limpiará la dirección de Vertical Section.\n" +
        "Se desbloquearán las unidades.\n\n" +
        "Esta acción no se puede deshacer.",
    );

    if (!confirmed) {
      return;
    }

    const nextProject = createInitialProject();

    setUnitSystem(nextProject.unitSystem);
    setPlannedSurveys(nextProject.plannedSurveys);
    setActualSurveys(nextProject.actualSurveys);
    setVerticalSectionDirection(nextProject.verticalSectionDirection);
    setTrajectoryDisplayMode(nextProject.trajectoryDisplayMode);
    setActiveView("input");

    localStorage.removeItem(workspaceStorageKey);
  }

  function handleLoadDemoWell(demoWellId) {
    const selectedDemoWell = DEMO_WELLS.find(
      (demoWell) => demoWell.id === demoWellId,
    );

    if (!selectedDemoWell) {
      return;
    }

    const confirmed = window.confirm(
      `¿Deseas cargar el modelo "${selectedDemoWell.name}"?\n\n` +
        "Esto reemplazará los surveys actuales.\n\n" +
        "Esta acción no se puede deshacer.",
    );

    if (!confirmed) {
      return;
    }

    setUnitSystem(selectedDemoWell.unitSystem);
    const demoStartDateTime = subtractDaysFromDateTimeLocal(
      getCurrentDateTimeLocal(),
      1,
    );

    /*
     * Por ahora cargamos el demo como planned y actual.
     * For now, the demo is loaded as both planned and actual.
     *
     * Después podremos crear demos donde planned y actual sean diferentes.
     */
    setPlannedSurveys(
      applyIncrementalDateTimesToDemoSurveys(
        normalizeSurveysDateTime(
          selectedDemoWell.plannedSurveys ?? selectedDemoWell.surveys,
        ),
        demoStartDateTime,
      ),
    );

    setActualSurveys(
      applyIncrementalDateTimesToDemoSurveys(
        normalizeSurveysDateTime(
          selectedDemoWell.actualSurveys ??
            selectedDemoWell.plannedSurveys ??
            selectedDemoWell.surveys,
        ),
        demoStartDateTime,
      ),
    );

    setVerticalSectionDirection(selectedDemoWell.verticalSectionDirection);
    setTrajectoryDisplayMode(TRAJECTORY_DISPLAY_MODES.BOTH);
    setActiveView("plan");
  }

  /*
   * El Viewer técnico solamente se muestra
   * cuando existe una sesión autenticada.
   *
   * The technical Viewer is displayed only
   * when an authenticated session exists.
   */
  if (!isAuthenticated) {
    return (
      <main className="app app--authentication">
        <LoginForm
          status={authStatus}
          error={authError}
          onSignIn={signIn}
          translations={translations.auth}
        />
      </main>
    );
  }

  return (
    <main className="app">
      <Navbar
        language={language}
        onChangeLanguage={handleChangeLanguage}
        translations={translations.navbar}
        apiStatus={apiStatus}
        apiVersion={apiHealthData?.version ?? null}
        onRetryApiConnection={refreshApiHealth}
        authUser={authUser}
        authStatus={authStatus}
        onSignOut={signOut}
        authTranslations={translations.auth}
        unitSystem={unitSystem}
        onChangeUnitSystem={handleChangeUnitSystem}
        isUnitLocked={isUnitLocked}
        onResetProject={handleResetProject}
        demoWells={DEMO_WELLS}
        onLoadDemoWell={handleLoadDemoWell}
      />

      <ViewTabs activeView={activeView} onChangeView={setActiveView} />

      {calculation.error && (
        <div className="app__error">{calculation.error}</div>
      )}

      {comparisonCalculation.error && !calculation.error && (
        <div className="app__error">{comparisonCalculation.error}</div>
      )}

      {activeView === "input" && (
        <PlannedActualInput
          plannedSurveys={plannedSurveys}
          actualSurveys={actualSurveys}
          onChangePlannedSurveys={setPlannedSurveys}
          onChangeActualSurveys={setActualSurveys}
          unitSystem={unitSystem}
        />
      )}
      {shouldShowTrajectoryDisplayMode && !calculation.error && (
        <TrajectoryDisplayMode
          value={trajectoryDisplayMode}
          onChange={setTrajectoryDisplayMode}
        />
      )}

      {activeView === "results" && !calculation.error && (
        <PlannedActualResults
          plannedResults={plannedCalculation.results}
          actualResults={actualCalculation.results}
          comparison={comparisonCalculation.comparison}
          unitSystem={unitSystem}
        />
      )}

      {activeView === "plan" && !calculation.error && (
        <PlanView2D
          plannedResults={plannedCalculation.results}
          actualResults={actualCalculation.results}
          unitSystem={unitSystem}
          trajectoryDisplayMode={trajectoryDisplayMode}
        />
      )}

      {activeView === "vertical" && !calculation.error && (
        <VerticalView2D
          plannedResults={plannedCalculation.results}
          actualResults={actualCalculation.results}
          unitSystem={unitSystem}
          verticalSectionDirection={verticalSectionDirection}
          onChangeVerticalSectionDirection={setVerticalSectionDirection}
          trajectoryDisplayMode={trajectoryDisplayMode}
        />
      )}

      {activeView === "threeD" && !calculation.error && (
        <WellPath3D
          plannedResults={plannedCalculation.results}
          actualResults={actualCalculation.results}
          unitSystem={unitSystem}
          trajectoryDisplayMode={trajectoryDisplayMode}
        />
      )}
    </main>
  );
}

export default App;

// La conexión quedará:
// App.jsx
// ├── language
// ├── translations
// └── Navbar
//     └── LanguageSelector
