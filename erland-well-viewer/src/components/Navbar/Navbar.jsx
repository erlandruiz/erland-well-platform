import ApiStatus from "../ApiStatus/ApiStatus";
import LanguageSelector from "../LanguageSelector/LanguageSelector";

import UserSession from "../UserSession/UserSession";

import "./Navbar.css";

/*
 * Barra principal del Viewer.
 * Main Viewer navigation bar.
 *
 * Los textos visibles llegan desde App.jsx
 * según el idioma seleccionado.
 *
 * Visible texts are provided by App.jsx
 * according to the selected language.
 */
function Navbar({
  language,
  onChangeLanguage,
  translations,

  apiStatus = null,
  apiVersion = null,
  onRetryApiConnection,

  authUser,
  authStatus,
  onSignOut,
  authTranslations,

  unitSystem,
  onChangeUnitSystem,
  isUnitLocked,

  onResetProject,

  demoWells,
  onLoadDemoWell,
}) {
  return (
    <header className="navbar">
      <div className="navbar__brand">
        <span className="navbar__logo">EW</span>

        <div>
          <h1 className="navbar__title">Erland Well Viewer</h1>

          <p className="navbar__subtitle">{translations.subtitle}</p>
        </div>
      </div>

      <div className="navbar__meta">
        <label className="navbar__unit-selector">
          <span>{translations.units}</span>

          <select
            value={unitSystem}
            disabled={isUnitLocked}
            onChange={(event) => onChangeUnitSystem(event.target.value)}
          >
            <option value="feet">Feet / ft</option>

            <option value="meters">Meters / m</option>
          </select>

          {isUnitLocked && (
            <small className="navbar__unit-help">
              {translations.unitsLocked}
            </small>
          )}
        </label>

        <label className="navbar__demo-selector">
          <span>{translations.demoWells}</span>

          <select
            defaultValue=""
            onChange={(event) => {
              onLoadDemoWell(event.target.value);

              /*
               * Reinicia el selector después
               * de cargar el modelo.
               *
               * Resets the selector after
               * loading the model.
               */
              event.target.value = "";
            }}
          >
            <option value="" disabled>
              {translations.loadModel}
            </option>

            {demoWells.map((demoWell) => (
              <option key={demoWell.id} value={demoWell.id}>
                {demoWell.name}
              </option>
            ))}
          </select>
        </label>

        <LanguageSelector
          language={language}
          onChangeLanguage={onChangeLanguage}
          translations={translations}
        />

        <button
          type="button"
          className="navbar__reset"
          onClick={onResetProject}
        >
          {translations.newProject}
        </button>

        {apiStatus && (
          <ApiStatus
            status={apiStatus}
            version={apiVersion}
            onRetry={onRetryApiConnection}
            translations={translations}
          />
        )}

        {authUser && (
          <UserSession
            user={authUser}
            status={authStatus}
            onSignOut={onSignOut}
            translations={authTranslations}
          />
        )}

        <span className="navbar__badge">v0.5.0</span>
      </div>
    </header>
  );
}

export default Navbar;
