import {
  LANGUAGE,
} from "../../i18n/translations";

import "./LanguageSelector.css";

/*
 * Selector de idioma del Viewer.
 * Viewer language selector.
 *
 * Este componente solo muestra el selector.
 * El estado del idioma permanecerá en App.jsx.
 *
 * This component only renders the selector.
 * The language state will remain in App.jsx.
 */
function LanguageSelector({
  language,
  onChangeLanguage,
  translations,
}) {
  return (
    <label className="language-selector">
      <span className="language-selector__label">
        {translations.language}
      </span>

      <select
        className="language-selector__select"
        value={language}
        aria-label={translations.language}
        onChange={(event) =>
          onChangeLanguage(event.target.value)
        }
      >
        <option value={LANGUAGE.SPANISH}>
          {translations.spanish}
        </option>

        <option value={LANGUAGE.ENGLISH}>
          {translations.english}
        </option>
      </select>
    </label>
  );
}

export default LanguageSelector;