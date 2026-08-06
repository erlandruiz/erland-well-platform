import {
  DEFAULT_LANGUAGE,
  LANGUAGE,
  TRANSLATIONS,
} from "./translations";

/*
 * Clave utilizada para guardar la preferencia
 * de idioma en el navegador.
 *
 * Key used to save the language preference
 * in the browser.
 */
export const LANGUAGE_STORAGE_KEY =
  "erland-well-viewer-language";

/*
 * Comprueba si el idioma está soportado.
 * Checks whether the language is supported.
 */
export function isSupportedLanguage(language) {
  return Object.values(LANGUAGE).includes(
    language,
  );
}

/*
 * Detecta el idioma preferido del navegador.
 * Detects the browser's preferred language.
 */
export function detectBrowserLanguage() {
  const browserLanguage =
    navigator.language?.toLowerCase() ?? "";

  if (browserLanguage.startsWith("es")) {
    return LANGUAGE.SPANISH;
  }

  return LANGUAGE.ENGLISH;
}

/*
 * Obtiene el idioma inicial del Viewer.
 *
 * Primero revisa localStorage.
 * Si no existe una preferencia guardada,
 * utiliza el idioma del navegador.
 *
 * Gets the Viewer's initial language.
 *
 * It checks localStorage first.
 * If no saved preference exists,
 * it uses the browser language.
 */
export function getInitialLanguage() {
  const savedLanguage =
    localStorage.getItem(
      LANGUAGE_STORAGE_KEY,
    );

  if (isSupportedLanguage(savedLanguage)) {
    return savedLanguage;
  }

  const detectedLanguage =
    detectBrowserLanguage();

  return (
    detectedLanguage ??
    DEFAULT_LANGUAGE
  );
}

/*
 * Guarda el idioma seleccionado.
 * Saves the selected language.
 */
export function saveLanguage(language) {
  if (!isSupportedLanguage(language)) {
    throw new Error(
      `Unsupported language: ${language}.`,
    );
  }

  localStorage.setItem(
    LANGUAGE_STORAGE_KEY,
    language,
  );
}

/*
 * Obtiene los textos completos de un idioma.
 * Returns all texts for a language.
 */
export function getTranslations(language) {
  if (!isSupportedLanguage(language)) {
    return TRANSLATIONS[DEFAULT_LANGUAGE];
  }

  return TRANSLATIONS[language];
}