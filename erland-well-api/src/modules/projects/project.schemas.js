import {
  z,
} from "zod";

import {
  PROJECT_GEOGRAPHIC_REFERENCE_LIMITS,
  PROJECT_NAME_LIMITS,
} from "./project.constants.js";

/*
 * Normaliza Map Zone cuando el usuario
 * deja el campo vacío.
 *
 * Normalizes Map Zone when the user
 * leaves the field empty.
 *
 * ""     -> null
 * "   "  -> null
 * "17S"  -> "17S"
 */
function preprocessMapZone(
  value,
) {
  if (
    typeof value !==
    "string"
  ) {
    return value;
  }

  const trimmedValue =
    value.trim();

  if (
    trimmedValue.length ===
    0
  ) {
    return null;
  }

  return trimmedValue;
}

/*
 * Sistema de referencia geográfica
 * utilizado por el Project.
 *
 * Geographic reference system
 * used by the Project.
 */
const geographicReferenceSystemSchema =
  z
    .object({
      /*
       * Sistema geodésico.
       *
       * Geodetic system.
       *
       * Ejemplo / Example:
       * Flat Earth
       */
      geodeticSystem: z
        .string({
          error:
            "Geodetic system must be a string.",
        })
        .trim()
        .min(
          2,
          "Geodetic system must contain at least 2 characters.",
        )
        .max(
          PROJECT_GEOGRAPHIC_REFERENCE_LIMITS
            .GEODETIC_SYSTEM_MAX_LENGTH,
          `Geodetic system must contain at most ${PROJECT_GEOGRAPHIC_REFERENCE_LIMITS.GEODETIC_SYSTEM_MAX_LENGTH} characters.`,
        ),

      /*
       * Datum geodésico.
       *
       * Geodetic datum.
       *
       * Ejemplo / Example:
       * WGS 1984
       */
      geodeticDatum: z
        .string({
          error:
            "Geodetic datum must be a string.",
        })
        .trim()
        .min(
          2,
          "Geodetic datum must contain at least 2 characters.",
        )
        .max(
          PROJECT_GEOGRAPHIC_REFERENCE_LIMITS
            .GEODETIC_DATUM_MAX_LENGTH,
          `Geodetic datum must contain at most ${PROJECT_GEOGRAPHIC_REFERENCE_LIMITS.GEODETIC_DATUM_MAX_LENGTH} characters.`,
        ),

      /*
       * Zona cartográfica.
       *
       * Map zone.
       *
       * Puede ser null cuando el sistema
       * geográfico no necesita una zona.
       *
       * It may be null when the geographic
       * system does not require a map zone.
       */
      mapZone: z
        .preprocess(
          preprocessMapZone,

          z
            .string({
              error:
                "Map zone must be a string.",
            })
            .trim()
            .max(
              PROJECT_GEOGRAPHIC_REFERENCE_LIMITS
                .MAP_ZONE_MAX_LENGTH,
              `Map zone must contain at most ${PROJECT_GEOGRAPHIC_REFERENCE_LIMITS.MAP_ZONE_MAX_LENGTH} characters.`,
            )
            .nullable()
            .optional(),
        ),
    })

    /*
     * Rechaza propiedades geográficas
     * que el backend no reconoce.
     *
     * Rejects geographic properties
     * unknown to the backend.
     */
    .strict();

/*
 * Valida la solicitud utilizada para
 * crear un nuevo Project.
 *
 * Validates the request used to create
 * a new Project.
 *
 * El cliente solamente controla:
 *
 * The client only controls:
 *
 * - name
 * - geographicReferenceSystem
 *
 * El cliente NO puede enviar:
 *
 * The client CANNOT submit:
 *
 * - companyId
 * - createdBy
 * - updatedBy
 * - schemaVersion
 * - isDeleted
 * - deletedAt
 * - deletedBy
 */
export const createProjectSchema =
  z
    .object({
      /*
       * Nombre visible del Project.
       *
       * Visible Project name.
       */
      name: z
        .string({
          error:
            "Project name must be a string.",
        })
        .trim()
        .min(
          PROJECT_NAME_LIMITS
            .MIN_LENGTH,
          `Project name must contain at least ${PROJECT_NAME_LIMITS.MIN_LENGTH} characters.`,
        )
        .max(
          PROJECT_NAME_LIMITS
            .MAX_LENGTH,
          `Project name must contain at most ${PROJECT_NAME_LIMITS.MAX_LENGTH} characters.`,
        ),

      /*
       * Sistema de referencia geográfica
       * completo del Project.
       *
       * Complete geographic reference
       * system of the Project.
       */
      geographicReferenceSystem:
        geographicReferenceSystemSchema,
    })

    /*
     * Impide que el cliente agregue
     * campos controlados por el backend.
     *
     * Prevents the client from adding
     * backend-controlled fields.
     */
    .strict();

/*
 * Valida una actualización parcial
 * de Project.
 *
 * Validates a partial Project update.
 *
 * Los campos de primer nivel pueden
 * actualizarse individualmente.
 *
 * Top-level fields may be updated
 * individually.
 *
 * Si geographicReferenceSystem se envía,
 * debe enviarse completo.
 *
 * If geographicReferenceSystem is submitted,
 * it must be submitted completely.
 */
export const updateProjectSchema =
  createProjectSchema
    .partial()

    /*
     * PATCH debe contener por lo menos
     * un campo permitido.
     *
     * PATCH must contain at least
     * one allowed field.
     */
    .refine(
      (
        data,
      ) =>
        Object.keys(
          data,
        ).length >
        0,
      {
        message:
          "At least one Project field must be provided.",
      },
    );