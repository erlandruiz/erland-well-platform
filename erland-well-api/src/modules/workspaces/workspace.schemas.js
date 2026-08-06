import { z } from "zod";

import {
  WORKSPACE_NAME_LIMITS,
  WORKSPACE_SURVEY_DATE_TIME_PATTERN,
  WORKSPACE_SURVEY_LIMITS,
  WORKSPACE_TRAJECTORY_DISPLAY_MODE_VALUES,
  WORKSPACE_VIEWER_UNIT_SYSTEM_VALUES,
} from "./workspace.constants.js";

/*
 * Comprueba que Date/Time represente una fecha
 * y hora local verdaderamente válida.
 *
 * Checks that Date/Time represents a genuinely
 * valid local date and time.
 */
function isValidSurveyDateTime(value) {
  if (
    typeof value !== "string" ||
    !WORKSPACE_SURVEY_DATE_TIME_PATTERN.test(value)
  ) {
    return false;
  }

  const [datePart, timePart] = value.split("T");

  const [year, month, day] = datePart.split("-").map(Number);

  const [completeTime, fraction = ""] = timePart.split(".");

  const [hour, minute, second] = completeTime.split(":").map(Number);

  /*
   * Convierte la fracción opcional
   * a milisegundos.
   *
   * Converts the optional fraction
   * into milliseconds.
   *
   * .4   → 400 ms
   * .48  → 480 ms
   * .482 → 482 ms
   */
  const milliseconds = fraction ? Number(fraction.padEnd(3, "0")) : 0;

  const date = new Date(
    Date.UTC(year, month - 1, day, hour, minute, second, milliseconds),
  );

  /*
   * Impide que Date normalice silenciosamente
   * valores inválidos como 30 de febrero.
   *
   * Prevents Date from silently normalizing
   * invalid values such as February 30.
   */
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute &&
    date.getUTCSeconds() === second &&
    date.getUTCMilliseconds() === milliseconds
  );
}

/*
 * Convierte Date/Time local a un valor
 * comparable de milisegundos.
 *
 * Converts local Date/Time into a comparable
 * millisecond timestamp.
 */
function getSurveyDateTimeTimestamp(value) {
  if (!isValidSurveyDateTime(value)) {
    return Number.NaN;
  }

  return Date.parse(`${value}Z`);
}

/*
 * Normaliza cualquier ángulo finito
 * al rango 0° <= angle < 360°.
 *
 * Normalizes any finite angle
 * to the range 0° <= angle < 360°.
 */
function normalizeAngleDeg(angle) {
  return ((angle % 360) + 360) % 360;
}

/*
 * Convierte Vertical Section Direction
 * desde texto a número cuando sea necesario.
 *
 * Converts Vertical Section Direction
 * from text into a number when required.
 *
 * El input HTML del Viewer entrega un string
 * aunque utilice type="number".
 *
 * The Viewer HTML input returns a string
 * even when using type="number".
 */
function preprocessVerticalSectionDirection(value) {
  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();

  /*
   * No convertimos una cadena vacía a cero.
   *
   * An empty string is not converted
   * into zero.
   */
  if (trimmedValue.length === 0) {
    return value;
  }

  return Number(trimmedValue);
}

/*
 * Número finito utilizado por las estaciones.
 *
 * Finite number used by survey stations.
 */
const finiteSurveyNumberSchema = z
  .number({
    error: "Survey value must be a number.",
  })
  .refine((value) => Number.isFinite(value), {
    message: "Survey value must be a finite number.",
  });

/*
 * Estructura original de una estación.
 *
 * Original survey station structure.
 *
 * Se utiliza strict para impedir que el cliente
 * envíe resultados calculados como TVD o DLS.
 *
 * Strict mode prevents the client from sending
 * calculated results such as TVD or DLS.
 */
const surveyStationSchema = z
  .object({
    /*
     * Measured Depth.
     * Profundidad medida.
     */
    md: finiteSurveyNumberSchema.refine(
      (value) => value >= WORKSPACE_SURVEY_LIMITS.MIN_MD,
      {
        message: "Survey MD must be greater than or equal to 0.",
      },
    ),

    /*
     * Inclination en grados.
     * Inclination in degrees.
     */
    inc: finiteSurveyNumberSchema.refine(
      (value) =>
        value >= WORKSPACE_SURVEY_LIMITS.MIN_INCLINATION &&
        value <= WORKSPACE_SURVEY_LIMITS.MAX_INCLINATION,
      {
        message: "Survey inclination must be between 0 and 180 degrees.",
      },
    ),

    /*
     * Azimuth en grados.
     * Azimuth in degrees.
     */
    azi: finiteSurveyNumberSchema.refine(
      (value) =>
        value >= WORKSPACE_SURVEY_LIMITS.MIN_AZIMUTH &&
        value < WORKSPACE_SURVEY_LIMITS.MAX_AZIMUTH_EXCLUSIVE,
      {
        message:
          "Survey azimuth must be greater than or equal to 0 and lower than 360 degrees.",
      },
    ),

    /*
     * Fecha y hora local de la estación.
     *
     * Local date and time
     * of the station.
     */
    dateTime: z
      .string({
        error: "Survey Date/Time must be a string.",
      })
      .trim()
      .regex(
        WORKSPACE_SURVEY_DATE_TIME_PATTERN,
        "Survey Date/Time must use YYYY-MM-DDTHH:mm:ss with optional milliseconds.",
      )
      .refine(isValidSurveyDateTime, {
        message:
          "Survey Date/Time must represent a valid calendar date and time.",
      }),
  })

  /*
   * Rechaza campos adicionales como:
   * tvd, north, east, dls o verticalSection.
   *
   * Rejects additional fields such as:
   * tvd, north, east, dls, or verticalSection.
   */
  .strict();

/*
 * Arreglo de estaciones con validaciones
 * de secuencia técnica y cronológica.
 *
 * Survey station array with technical
 * and chronological sequence validations.
 */
const surveyTrajectorySchema = z
  .array(surveyStationSchema)
  .min(
    WORKSPACE_SURVEY_LIMITS.MIN_STATIONS,
    "A survey trajectory must contain at least one station.",
  )
  .superRefine((surveys, context) => {
    for (let index = 1; index < surveys.length; index += 1) {
      const previousStation = surveys[index - 1];

      const currentStation = surveys[index];

      /*
       * MD debe aumentar estrictamente.
       *
       * MD must increase strictly.
       */
      if (currentStation.md <= previousStation.md) {
        context.addIssue({
          code: "custom",

          path: [index, "md"],

          message: "Survey MD values must increase strictly between stations.",
        });
      }

      const previousTimestamp = getSurveyDateTimeTimestamp(
        previousStation.dateTime,
      );

      const currentTimestamp = getSurveyDateTimeTimestamp(
        currentStation.dateTime,
      );

      /*
       * Las fechas individuales inválidas ya son
       * reportadas por surveyStationSchema.
       *
       * Invalid individual dates are already
       * reported by surveyStationSchema.
       */
      if (
        !Number.isFinite(previousTimestamp) ||
        !Number.isFinite(currentTimestamp)
      ) {
        continue;
      }

      /*
       * Date/Time debe aumentar estrictamente
       * para permitir la futura ROP.
       *
       * Date/Time must increase strictly
       * to support future ROP.
       */
      if (currentTimestamp <= previousTimestamp) {
        context.addIssue({
          code: "custom",

          path: [index, "dateTime"],

          message:
            "Survey Date/Time values must increase strictly between stations.",
        });
      }
    }
  });

/*
 * Vertical Section Direction recibida
 * desde el Viewer.
 *
 * Vertical Section Direction received
 * from the Viewer.
 *
 * Acepta:
 * 90
 * "90"
 * -10
 * 360
 * 450
 *
 * Produce:
 * 90
 * 90
 * 350
 * 0
 * 90
 */
const verticalSectionDirectionSchema = z
  .preprocess(
    preprocessVerticalSectionDirection,

    z
      .number({
        error: "Vertical Section Direction must be a number.",
      })
      .refine((value) => Number.isFinite(value), {
        message: "Vertical Section Direction must be a finite number.",
      }),
  )
  .transform(normalizeAngleDeg);

/*
 * Estado técnico que actualmente mantiene
 * Erland Well Viewer.
 *
 * Technical state currently maintained
 * by Erland Well Viewer.
 */
const viewerStateSchema = z
  .object({
    unitSystem: z.enum([...WORKSPACE_VIEWER_UNIT_SYSTEM_VALUES]),

    plannedSurveys: surveyTrajectorySchema,

    actualSurveys: surveyTrajectorySchema,

    verticalSectionDirection: verticalSectionDirectionSchema,

    trajectoryDisplayMode: z.enum([
      ...WORKSPACE_TRAJECTORY_DISPLAY_MODE_VALUES,
    ]),
  })

  /*
   * Rechaza propiedades técnicas desconocidas.
   *
   * Rejects unknown technical properties.
   */
  .strict();

/*
 * Valida la solicitud utilizada para crear
 * un nuevo Workspace.
 *
 * Validates the request used to create
 * a new Workspace.
 *
 * El cliente no puede enviar:
 *
 * The client cannot submit:
 *
 * companyId
 * createdBy
 * updatedBy
 * schemaVersion
 * coreVersion
 * isDeleted
 * deletedAt
 * deletedBy
 */
export const createWorkspaceSchema = z
  .object({
    /*
     * Nombre visible dentro del Viewer.
     *
     * Visible name inside the Viewer.
     */
    name: z
      .string({
        error: "Workspace name must be a string.",
      })
      .trim()
      .min(
        WORKSPACE_NAME_LIMITS.MIN_LENGTH,
        `Workspace name must contain at least ${WORKSPACE_NAME_LIMITS.MIN_LENGTH} characters.`,
      )
      .max(
        WORKSPACE_NAME_LIMITS.MAX_LENGTH,
        `Workspace name must contain at most ${WORKSPACE_NAME_LIMITS.MAX_LENGTH} characters.`,
      ),

    /*
     * Estado completo enviado por el Viewer.
     *
     * Complete state submitted
     * by the Viewer.
     */
    viewerState: viewerStateSchema,
  })

  /*
   * Impide que el cliente envíe campos
   * controlados por el backend.
   *
   * Prevents the client from submitting
   * backend-controlled fields.
   */
  .strict();


  /*
 * Valida la solicitud utilizada para actualizar
 * parcialmente un Workspace existente.
 *
 * Validates the request used to partially update
 * an existing Workspace.
 *
 * Los campos de nivel superior son opcionales:
 *
 * Top-level fields are optional:
 *
 * - name;
 * - viewerState.
 *
 * Si viewerState se envía, debe contener
 * el estado técnico completo del Viewer.
 *
 * When viewerState is submitted, it must contain
 * the complete technical Viewer state.
 */
export const updateWorkspaceSchema =
  createWorkspaceSchema
    .partial()

    /*
     * PATCH debe modificar por lo menos
     * un campo permitido.
     *
     * PATCH must modify at least
     * one allowed field.
     */
    .refine(
      (
        data,
      ) =>
        Object.keys(
          data,
        ).length > 0,
      {
        message:
          "At least one Workspace field must be provided.",
      },
    );
