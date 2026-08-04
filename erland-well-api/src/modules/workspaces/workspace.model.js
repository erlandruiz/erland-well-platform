import { mongoose } from "mongoose";

const { Schema, model, models } = mongoose;

import {
  WORKSPACE_CORE_VERSION,
  WORKSPACE_NAME_LIMITS,
  WORKSPACE_SCHEMA_VERSION,
  WORKSPACE_SURVEY_DATE_TIME_PATTERN,
  WORKSPACE_SURVEY_LIMITS,
  WORKSPACE_TRAJECTORY_DISPLAY_MODES,
  WORKSPACE_TRAJECTORY_DISPLAY_MODE_VALUES,
  WORKSPACE_VERTICAL_SECTION_DIRECTION_LIMITS,
  WORKSPACE_VIEWER_UNIT_SYSTEMS,
  WORKSPACE_VIEWER_UNIT_SYSTEM_VALUES,
} from "./workspace.constants.js";

/*
 * Comprueba que Date/Time represente una fecha
 * y hora local verdaderamente válida.
 *
 * Checks that Date/Time represents a genuinely
 * valid local date and time.
 *
 * No utilizamos Date como tipo persistente porque
 * el Viewer trabaja actualmente con fecha y hora
 * local sin información de zona horaria.
 *
 * Date is not used as the persistent type because
 * the Viewer currently works with local date and
 * time without timezone information.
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
   * Convierte uno, dos o tres dígitos
   * fraccionales a milisegundos.
   *
   * Converts one, two, or three fractional
   * digits into milliseconds.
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
   * Date puede normalizar silenciosamente valores
   * inválidos, por ejemplo 30 de febrero.
   *
   * Comparamos cada componente para impedir
   * esa normalización silenciosa.
   *
   * Date may silently normalize invalid values,
   * such as February 30.
   *
   * Every component is compared to prevent
   * that silent normalization.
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
 * Convierte Date/Time local a un número
 * comparable de milisegundos.
 *
 * Converts local Date/Time into a comparable
 * millisecond timestamp.
 *
 * Agregamos Z únicamente para que JavaScript
 * interprete todos los valores con la misma base.
 *
 * Z is added only so JavaScript interprets
 * every value using the same base.
 *
 * La zona horaria real no se persiste ni modifica.
 *
 * The real timezone is neither persisted
 * nor modified.
 */
function getSurveyDateTimeTimestamp(value) {
  if (!isValidSurveyDateTime(value)) {
    return Number.NaN;
  }

  return Date.parse(`${value}Z`);
}

/*
 * Comprueba que cada MD sea estrictamente
 * mayor que el MD anterior.
 *
 * Checks that every MD is strictly greater
 * than the previous MD.
 */
function hasStrictlyIncreasingMd(surveys) {
  if (!Array.isArray(surveys)) {
    return false;
  }

  return surveys.every((station, index) => {
    if (index === 0) {
      return true;
    }

    return station.md > surveys[index - 1].md;
  });
}

/*
 * Comprueba que Date/Time aumente
 * estrictamente entre estaciones.
 *
 * Checks that Date/Time increases
 * strictly between stations.
 *
 * La validación individual de cada estación
 * se encarga del formato y del calendario.
 *
 * Individual station validation handles
 * the format and calendar validity.
 */
function hasStrictlyIncreasingDateTime(surveys) {
  if (!Array.isArray(surveys)) {
    return false;
  }

  const timestamps = surveys.map((station) =>
    getSurveyDateTimeTimestamp(station.dateTime),
  );

  /*
   * Cuando existe una fecha individual inválida,
   * dejamos que dateTime genere el error específico:
   *
   * viewerState.plannedSurveys.0.dateTime
   *
   * When an individual date is invalid, dateTime
   * is allowed to generate the specific error.
   */
  if (timestamps.some((timestamp) => !Number.isFinite(timestamp))) {
    return true;
  }

  return timestamps.every((timestamp, index) => {
    if (index === 0) {
      return true;
    }

    return timestamp > timestamps[index - 1];
  });
}

/*
 * Estructura persistente de una estación
 * original de survey.
 *
 * Persistent structure of an original
 * survey station.
 *
 * No almacenamos resultados calculados como:
 * TVD, North, East, DLS o Vertical Section.
 *
 * Calculated results such as TVD, North,
 * East, DLS, or Vertical Section are not stored.
 *
 * Estos resultados se regeneran utilizando
 * erland-well-core.
 *
 * Those results are regenerated using
 * erland-well-core.
 */
const surveyStationSchema = new Schema(
  {
    /*
     * Measured Depth.
     * Profundidad medida.
     */
    md: {
      type: Number,

      required: true,

      min: WORKSPACE_SURVEY_LIMITS.MIN_MD,

      validate: {
        validator(value) {
          return Number.isFinite(value);
        },

        message: "Survey MD must be a finite number.",
      },
    },

    /*
     * Inclination en grados.
     * Inclination in degrees.
     */
    inc: {
      type: Number,

      required: true,

      min: WORKSPACE_SURVEY_LIMITS.MIN_INCLINATION,

      max: WORKSPACE_SURVEY_LIMITS.MAX_INCLINATION,

      validate: {
        validator(value) {
          return Number.isFinite(value);
        },

        message: "Survey inclination must be a finite number.",
      },
    },

    /*
     * Azimuth en grados.
     * Azimuth in degrees.
     */
    azi: {
      type: Number,

      required: true,

      validate: {
        validator(value) {
          return (
            Number.isFinite(value) &&
            value >= WORKSPACE_SURVEY_LIMITS.MIN_AZIMUTH &&
            value < WORKSPACE_SURVEY_LIMITS.MAX_AZIMUTH_EXCLUSIVE
          );
        },

        message:
          "Survey azimuth must be greater than or equal to 0 and lower than 360 degrees.",
      },
    },

    /*
     * Fecha y hora local de la medición.
     *
     * Local date and time
     * of the measurement.
     *
     * Se guarda como texto para no aplicar
     * conversiones automáticas de zona horaria.
     *
     * It is stored as text to prevent automatic
     * timezone conversions.
     */
    dateTime: {
      type: String,

      required: true,

      trim: true,

      validate: {
        validator: isValidSurveyDateTime,

        message:
          "Survey Date/Time must be a valid local value using YYYY-MM-DDTHH:mm:ss with optional milliseconds.",
      },
    },
  },
  {
    /*
     * Las estaciones no necesitan un ObjectId
     * independiente dentro del arreglo.
     *
     * Stations do not need an independent
     * ObjectId inside the array.
     */
    _id: false,
  },
);

/*
 * Validaciones reutilizadas por Planned
 * y Actual.
 *
 * Validations reused by Planned
 * and Actual.
 */
const surveyArrayValidations = [
  {
    validator(surveys) {
      return (
        Array.isArray(surveys) &&
        surveys.length >= WORKSPACE_SURVEY_LIMITS.MIN_STATIONS
      );
    },

    message: "A survey trajectory must contain at least one station.",
  },

  {
    validator: hasStrictlyIncreasingMd,

    message: "Survey MD values must increase strictly between stations.",
  },

  {
    validator: hasStrictlyIncreasingDateTime,

    message: "Survey Date/Time values must increase strictly between stations.",
  },
];

/*
 * Estado técnico utilizado actualmente
 * por Erland Well Viewer.
 *
 * Technical state currently used
 * by Erland Well Viewer.
 */
const viewerStateSchema = new Schema(
  {
    /*
     * Sistema de unidades simplificado
     * utilizado por el Viewer actual.
     *
     * Simplified unit system used
     * by the current Viewer.
     */
    unitSystem: {
      type: String,

      enum: WORKSPACE_VIEWER_UNIT_SYSTEM_VALUES,

      default: WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET,

      required: true,
    },

    /*
     * Trayectoria planificada original.
     * Original planned trajectory.
     */
    plannedSurveys: {
      type: [surveyStationSchema],

      required: true,

      validate: surveyArrayValidations,
    },

    /*
     * Trayectoria real original.
     * Original actual trajectory.
     */
    actualSurveys: {
      type: [surveyStationSchema],

      required: true,

      validate: surveyArrayValidations,
    },

    /*
     * Dirección de sección vertical normalizada.
     *
     * Normalized vertical section direction.
     *
     * El servicio normalizará entradas como:
     *
     * The service will normalize inputs such as:
     *
     * -10 → 350
     * 360 → 0
     * 450 → 90
     */
    verticalSectionDirection: {
      type: Number,

      default: 0,

      required: true,

      validate: {
        validator(value) {
          return (
            Number.isFinite(value) &&
            value >= WORKSPACE_VERTICAL_SECTION_DIRECTION_LIMITS.MIN &&
            value < WORKSPACE_VERTICAL_SECTION_DIRECTION_LIMITS.MAX_EXCLUSIVE
          );
        },

        message:
          "Vertical Section Direction must be greater than or equal to 0 and lower than 360 degrees.",
      },
    },

    /*
     * Trayectoria visible actualmente
     * dentro del Viewer.
     *
     * Trajectory currently visible
     * inside the Viewer.
     */
    trajectoryDisplayMode: {
      type: String,

      enum: WORKSPACE_TRAJECTORY_DISPLAY_MODE_VALUES,

      default: WORKSPACE_TRAJECTORY_DISPLAY_MODES.BOTH,

      required: true,
    },
  },
  {
    /*
     * viewerState es un objeto embebido,
     * no una entidad MongoDB independiente.
     *
     * viewerState is an embedded object,
     * not an independent MongoDB entity.
     */
    _id: false,
  },
);

/*
 * Documento persistente de un Workspace
 * de Erland Well Platform.
 *
 * Persistent Workspace document
 * for Erland Well Platform.
 */
const workspaceSchema = new Schema(
  {
    /*
     * Nombre visible del proyecto
     * dentro del Viewer.
     *
     * Visible project name
     * inside the Viewer.
     */
    name: {
      type: String,

      required: true,

      trim: true,

      minlength: WORKSPACE_NAME_LIMITS.MIN_LENGTH,

      maxlength: WORKSPACE_NAME_LIMITS.MAX_LENGTH,
    },

    /*
     * Empresa propietaria del Workspace.
     *
     * Company that owns the Workspace.
     */
    companyId: {
      type: Schema.Types.ObjectId,

      ref: "Company",

      required: true,
    },

    /*
     * Usuario que creó el Workspace.
     *
     * User who created the Workspace.
     */
    createdBy: {
      type: Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    /*
     * Usuario que realizó la modificación
     * más reciente.
     *
     * User who performed the most
     * recent modification.
     */
    updatedBy: {
      type: Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    /*
     * Versión de la estructura persistente.
     *
     * Persistent structure version.
     *
     * Será utilizada para migraciones futuras.
     *
     * It will be used for future migrations.
     */
    schemaVersion: {
      type: Number,

      default: WORKSPACE_SCHEMA_VERSION,

      required: true,

      immutable: true,

      min: 1,
    },

    /*
     * Versión del Core utilizada durante
     * el último guardado técnico.
     *
     * Core version used during
     * the latest technical save.
     */
    coreVersion: {
      type: String,

      default: WORKSPACE_CORE_VERSION,

      required: true,

      trim: true,
    },

    /*
     * Estado persistente del Viewer.
     * Persistent Viewer state.
     */
    viewerState: {
      type: viewerStateSchema,

      required: true,
    },

    /*
     * Eliminación lógica.
     * Soft deletion.
     */
    isDeleted: {
      type: Boolean,

      default: false,
    },

    deletedAt: {
      type: Date,

      default: null,
    },

    deletedBy: {
      type: Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },
  },
  {
    /*
     * Crea createdAt y updatedAt.
     * Creates createdAt and updatedAt.
     */
    timestamps: true,

    /*
     * No agrega el campo interno __v.
     * Does not add the internal __v field.
     */
    versionKey: false,

    /*
     * Nombre explícito de la colección.
     * Explicit collection name.
     */
    collection: "workspaces",
  },
);

/*
 * Optimiza la lista de Workspaces activos
 * de una empresa, ordenados por actualización.
 *
 * Optimizes active Workspace listings
 * for a company, ordered by update time.
 */
workspaceSchema.index({
  companyId: 1,

  isDeleted: 1,

  updatedAt: -1,
});

/*
 * Optimiza las consultas de Workspaces
 * creados por un usuario dentro de su empresa.
 *
 * Optimizes queries for Workspaces created
 * by a user inside their company.
 */
workspaceSchema.index({
  companyId: 1,

  createdBy: 1,

  isDeleted: 1,

  updatedAt: -1,
});

/*
 * Optimiza búsquedas por nombre dentro
 * de una empresa.
 *
 * Optimizes name lookups
 * inside a company.
 *
 * No es único: dos proyectos pueden
 * compartir el mismo nombre.
 *
 * It is not unique: two projects may
 * share the same name.
 */
workspaceSchema.index({
  companyId: 1,

  name: 1,

  isDeleted: 1,
});

/*
 * Evita recompilar el modelo durante
 * pruebas o recargas en desarrollo.
 *
 * Prevents recompiling the model during
 * tests or development reloads.
 */
const Workspace = models.Workspace ?? model("Workspace", workspaceSchema);

export default Workspace;
