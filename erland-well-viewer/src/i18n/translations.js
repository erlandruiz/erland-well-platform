/*
 * Idiomas disponibles en el Viewer.
 * Languages available in the Viewer.
 */
export const LANGUAGE = {
  SPANISH: "es",
  ENGLISH: "en",
};

/*
 * Idioma predeterminado de respaldo.
 * Default fallback language.
 */
export const DEFAULT_LANGUAGE = LANGUAGE.SPANISH;

/*
 * Textos visibles de la aplicación.
 * Visible application texts.
 *
 * Las claves deben mantenerse iguales en ambos idiomas.
 * Keys must remain identical in both languages.
 */
export const TRANSLATIONS = {
  [LANGUAGE.SPANISH]: {
    navbar: {
      subtitle: "Visor de trayectorias de pozos direccionales",

      units: "Unidades",

      unitsLocked: "Las unidades se bloquean después de ingresar estaciones",

      demoWells: "Pozos de demostración",

      loadModel: "Cargar modelo",

      newProject: "Nuevo proyecto",

      language: "Idioma",

      spanish: "Español",

      english: "Inglés",
      apiChecking: "Comprobando API",

      apiOnline: "API conectada",

      apiOffline: "API desconectada",

      retryApiConnection: "Volver a comprobar la conexión",
    },
    auth: {
      title: "Iniciar sesión",

      subtitle: "Accede a Erland Well Viewer con tu cuenta.",

      email: "Correo electrónico",

      emailPlaceholder: "usuario@empresa.com",

      password: "Contraseña",

      passwordPlaceholder: "Ingresa tu contraseña",

      signIn: "Iniciar sesión",

      signingIn: "Iniciando sesión...",

      restoringSession: "Comprobando sesión...",

      signedInAs: "Sesión iniciada como",

      signOut: "Cerrar sesión",

      signingOut: "Cerrando sesión...",

      invalidCredentials: "El correo o la contraseña son incorrectos.",

      connectionError: "No se pudo conectar con Erland Well API.",

      unexpectedError: "No fue posible iniciar sesión. Inténtalo nuevamente.",
    },
  },

  [LANGUAGE.ENGLISH]: {
    navbar: {
      subtitle: "Directional well trajectory viewer",

      units: "Units",

      unitsLocked: "Units are locked after entering survey stations",

      demoWells: "Demo wells",

      loadModel: "Load model",

      newProject: "New project",

      language: "Language",

      spanish: "Spanish",

      english: "English",
      apiChecking: "Checking API",

      apiOnline: "API connected",

      apiOffline: "API disconnected",

      retryApiConnection: "Check the connection again",
    },
    auth: {
      title: "Sign in",

      subtitle: "Access Erland Well Viewer with your account.",

      email: "Email address",

      emailPlaceholder: "user@company.com",

      password: "Password",

      passwordPlaceholder: "Enter your password",

      signIn: "Sign in",

      signingIn: "Signing in...",

      restoringSession: "Checking session...",

      signedInAs: "Signed in as",

      signOut: "Sign out",

      signingOut: "Signing out...",

      invalidCredentials: "The email or password is incorrect.",

      connectionError: "Unable to connect to Erland Well API.",

      unexpectedError: "Unable to sign in. Please try again.",
    },
  },
};

// i n t e r n a t i o n a l i z a t i o n
// ^                                     ^
// i             18 letras               n
