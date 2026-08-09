import mongoose from "mongoose";

import {
  PROJECT_GEOGRAPHIC_REFERENCE_LIMITS,
  PROJECT_NAME_LIMITS,
  PROJECT_SCHEMA_VERSION,
} from "./project.constants.js";

const { Schema, model, models } = mongoose;

/*
 * Define el sistema de referencia
 * geográfica utilizado por el Project.
 *
 * Defines the geographic reference
 * system used by the Project.
 *
 * Estos datos corresponden a la sección:
 *
 * These fields correspond to:
 *
 * Project Geographic Reference System
 */
const geographicReferenceSystemSchema = new Schema(
  {
    /*
     * Sistema geodésico seleccionado.
     *
     * Selected geodetic system.
     *
     * Ejemplo / Example:
     * Flat Earth
     */
    geodeticSystem: {
      type: String,

      required: true,

      trim: true,

      minlength: 2,

      maxlength: PROJECT_GEOGRAPHIC_REFERENCE_LIMITS.GEODETIC_SYSTEM_MAX_LENGTH,
    },

    /*
     * Datum geodésico utilizado
     * por el proyecto.
     *
     * Geodetic datum used
     * by the project.
     *
     * Ejemplo / Example:
     * WGS 1984
     */
    geodeticDatum: {
      type: String,

      required: true,

      trim: true,

      minlength: 2,

      maxlength: PROJECT_GEOGRAPHIC_REFERENCE_LIMITS.GEODETIC_DATUM_MAX_LENGTH,
    },

    /*
     * Zona cartográfica asociada
     * al sistema seleccionado.
     *
     * Map zone associated with
     * the selected system.
     *
     * Puede permanecer vacía cuando
     * el sistema utilizado no la requiere.
     *
     * It may remain empty when
     * the selected system does not require it.
     */
    mapZone: {
      type: String,

      default: null,

      trim: true,

      maxlength: PROJECT_GEOGRAPHIC_REFERENCE_LIMITS.MAP_ZONE_MAX_LENGTH,
    },
  },
  {
    /*
     * El sistema geográfico pertenece
     * al Project y no necesita ObjectId propio.
     *
     * The geographic system belongs
     * to the Project and does not need
     * its own ObjectId.
     */
    _id: false,

    versionKey: false,
  },
);

/*
 * Define la estructura persistente
 * de un Project.
 *
 * Defines the persistent structure
 * of a Project.
 */
const projectSchema = new Schema(
  {
    /*
     * Nombre visible del Project.
     *
     * Visible Project name.
     *
     * Ejemplo / Example:
     * Talara 2026
     */
    name: {
      type: String,

      required: true,

      trim: true,

      minlength: PROJECT_NAME_LIMITS.MIN_LENGTH,

      maxlength: PROJECT_NAME_LIMITS.MAX_LENGTH,
    },

    /*
     * Empresa propietaria del Project.
     *
     * Company that owns the Project.
     *
     * Esta referencia mantiene el aislamiento
     * multitenant de la plataforma.
     *
     * This reference preserves the platform's
     * multitenant isolation.
     */
    companyId: {
      type: Schema.Types.ObjectId,

      ref: "Company",

      required: true,
    },

    /*
     * Sistema de referencia geográfica
     * definido al crear el Project.
     *
     * Geographic reference system
     * defined when creating the Project.
     */
    geographicReferenceSystem: {
      type: geographicReferenceSystemSchema,

      required: true,
    },

    /*
     * Usuario que creó el Project.
     *
     * User who created the Project.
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
     * Permitirá realizar migraciones
     * futuras de forma controlada.
     *
     * It will allow future migrations
     * to be performed in a controlled way.
     */
    schemaVersion: {
      type: Number,

      default: PROJECT_SCHEMA_VERSION,

      required: true,

      immutable: true,

      min: 1,
    },

    /*
     * Eliminación lógica.
     *
     * Soft deletion.
     */
    isDeleted: {
      type: Boolean,

      default: false,

      required: true,
    },

    /*
     * Fecha de eliminación lógica.
     *
     * Soft-deletion date.
     */
    deletedAt: {
      type: Date,

      default: null,
    },

    /*
     * Usuario que realizó
     * la eliminación lógica.
     *
     * User who performed
     * the soft deletion.
     */
    deletedBy: {
      type: Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },
  },
  {
    /*
     * Crea createdAt y updatedAt.
     *
     * Creates createdAt and updatedAt.
     */
    timestamps: true,

    /*
     * No agrega el campo interno __v.
     *
     * Does not add the internal __v field.
     */
    versionKey: false,

    /*
     * Nombre explícito de la colección.
     *
     * Explicit collection name.
     */
    collection: "projects",
  },
);

/*
 * Optimiza la lista de Projects activos
 * pertenecientes a una empresa.
 *
 * Optimizes active Project listings
 * belonging to a company.
 */
projectSchema.index({
  companyId: 1,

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
 * El nombre no es único porque una empresa
 * puede reutilizar nombres de campañas
 * en diferentes periodos.
 *
 * The name is not unique because a company
 * may reuse campaign names across periods.
 */
projectSchema.index({
  companyId: 1,

  name: 1,

  isDeleted: 1,
});

/*
 * Optimiza consultas de Projects creados
 * por un usuario dentro de su empresa.
 *
 * Optimizes queries for Projects created
 * by a user inside their company.
 */
projectSchema.index({
  companyId: 1,

  createdBy: 1,

  isDeleted: 1,

  updatedAt: -1,
});

/*
 * Evita recompilar el modelo durante
 * pruebas o recargas de desarrollo.
 *
 * Prevents recompiling the model during
 * tests or development reloads.
 */
const Project = models.Project ?? model("Project", projectSchema);

export default Project;
