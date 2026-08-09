/*
 * Límites permitidos para
 * el nombre de un Project.
 *
 * Allowed limits for
 * a Project name.
 */
export const PROJECT_NAME_LIMITS =
  Object.freeze({
    MIN_LENGTH: 2,

    MAX_LENGTH: 120,
  });

/*
 * Límites permitidos para los campos
 * del sistema de referencia geográfica.
 *
 * Allowed limits for the geographic
 * reference system fields.
 */
export const PROJECT_GEOGRAPHIC_REFERENCE_LIMITS =
  Object.freeze({
    GEODETIC_SYSTEM_MAX_LENGTH:
      120,

    GEODETIC_DATUM_MAX_LENGTH:
      120,

    MAP_ZONE_MAX_LENGTH:
      80,
  });

/*
 * Versión actual de la estructura
 * persistente de Project.
 *
 * Current version of the persistent
 * Project structure.
 */
export const PROJECT_SCHEMA_VERSION =
  1;