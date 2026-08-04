/*
 * Versión actual de la estructura persistente
 * utilizada por los workspaces.
 *
 * Current version of the persistent structure
 * used by workspaces.
 */
export const WORKSPACE_SCHEMA_VERSION =
  1;

/*
 * Versión del Core con la que esta primera
 * estructura de Workspace fue diseñada.
 *
 * Core version against which this first
 * Workspace structure was designed.
 */
export const WORKSPACE_CORE_VERSION =
  "0.5.0";

/*
 * Sistemas de unidades utilizados actualmente
 * por Erland Well Viewer.
 *
 * Unit systems currently used
 * by Erland Well Viewer.
 *
 * Importante:
 * Estos valores pertenecen al Viewer actual.
 * No son los sistemas profesionales completos
 * definidos por erland-well-core.
 *
 * Important:
 * These values belong to the current Viewer.
 * They are not the complete professional unit
 * systems defined by erland-well-core.
 */
export const WORKSPACE_VIEWER_UNIT_SYSTEMS = {
  FEET:
    "feet",

  METERS:
    "meters",
};

/*
 * Lista reutilizable de unidades
 * válidas para el Viewer actual.
 *
 * Reusable list of valid units
 * for the current Viewer.
 */
export const WORKSPACE_VIEWER_UNIT_SYSTEM_VALUES =
  Object.values(
    WORKSPACE_VIEWER_UNIT_SYSTEMS,
  );

/*
 * Sistemas de unidades profesionales
 * definidos por erland-well-core 0.5.0.
 *
 * Professional unit systems defined
 * by erland-well-core 0.5.0.
 */
export const WORKSPACE_CORE_UNIT_SYSTEMS = {
  SI:
    "si",

  API:
    "api",

  API_US_SURVEY_FEET:
    "api_us_survey_feet",

  MIXED_API:
    "mixed_api",
};

/*
 * Lista reutilizable de sistemas
 * de unidades del Core.
 *
 * Reusable list of Core
 * unit systems.
 */
export const WORKSPACE_CORE_UNIT_SYSTEM_VALUES =
  Object.values(
    WORKSPACE_CORE_UNIT_SYSTEMS,
  );

/*
 * Relación temporal entre las unidades simples
 * del Viewer y los perfiles del Core.
 *
 * Temporary relationship between the Viewer's
 * simple units and the Core profiles.
 */
export const WORKSPACE_VIEWER_TO_CORE_UNIT_SYSTEM = {
  [WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET]:
    WORKSPACE_CORE_UNIT_SYSTEMS.API,

  [WORKSPACE_VIEWER_UNIT_SYSTEMS.METERS]:
    WORKSPACE_CORE_UNIT_SYSTEMS.SI,
};

/*
 * Modos disponibles para mostrar
 * las trayectorias del Viewer.
 *
 * Available modes for displaying
 * Viewer trajectories.
 */
export const WORKSPACE_TRAJECTORY_DISPLAY_MODES = {
  PLANNED:
    "planned",

  ACTUAL:
    "actual",

  BOTH:
    "both",
};

/*
 * Lista reutilizable de modos
 * de visualización válidos.
 *
 * Reusable list of valid
 * display modes.
 */
export const WORKSPACE_TRAJECTORY_DISPLAY_MODE_VALUES =
  Object.values(
    WORKSPACE_TRAJECTORY_DISPLAY_MODES,
  );

/*
 * Límites utilizados para el nombre
 * visible de un workspace.
 *
 * Limits used for the visible
 * workspace name.
 */
export const WORKSPACE_NAME_LIMITS = {
  MIN_LENGTH:
    2,

  MAX_LENGTH:
    160,
};

/*
 * Límites técnicos aplicados a
 * las estaciones de survey.
 *
 * Technical limits applied
 * to survey stations.
 */
export const WORKSPACE_SURVEY_LIMITS = {
  /*
   * Planned y Actual deben contener
   * al menos una estación.
   *
   * Planned and Actual must contain
   * at least one station.
   */
  MIN_STATIONS:
    1,

  /*
   * La profundidad medida no puede
   * ser negativa.
   *
   * Measured depth cannot
   * be negative.
   */
  MIN_MD:
    0,

  /*
   * La inclinación puede estar entre
   * 0 y 180 grados, ambos incluidos.
   *
   * Inclination may range from
   * 0 through 180 degrees.
   */
  MIN_INCLINATION:
    0,

  MAX_INCLINATION:
    180,

  /*
   * El azimut puede comenzar en cero,
   * pero debe ser menor que 360 grados.
   *
   * Azimuth may start at zero but
   * must be lower than 360 degrees.
   */
  MIN_AZIMUTH:
    0,

  MAX_AZIMUTH_EXCLUSIVE:
    360,
};

/*
 * Límites normalizados utilizados para
 * Vertical Section Direction.
 *
 * Normalized limits used for
 * Vertical Section Direction.
 */
export const WORKSPACE_VERTICAL_SECTION_DIRECTION_LIMITS = {
  MIN:
    0,

  MAX_EXCLUSIVE:
    360,
};

/*
 * Formato local utilizado actualmente
 * por el Viewer para Date/Time.
 *
 * Local Date/Time format currently
 * used by the Viewer.
 *
 * Los segundos son obligatorios para conservar
 * precisión suficiente para la futura ROP.
 *
 * Seconds are required to preserve enough
 * precision for future ROP calculations.
 *
 * También se permiten opcionalmente entre
 * uno y tres dígitos de milisegundos.
 *
 * One through three millisecond digits
 * are also optionally accepted.
 *
 * Ejemplos válidos / Valid examples:
 * 2026-07-30T15:34:05
 * 2026-07-30T15:34:05.4
 * 2026-07-30T15:34:05.482
 */
export const WORKSPACE_SURVEY_DATE_TIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?$/;