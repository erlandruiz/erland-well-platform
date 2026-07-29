import { mongoose } from "mongoose";

const { Schema, model, models } = mongoose;
/*
 * Define la estructura persistente
 * de una empresa dentro de la plataforma.
 *
 * Defines the persistent structure
 * of a company within the platform.
 */
const companySchema = new Schema(
  {
    /*
     * Nombre público de la empresa.
     *
     * Public company name.
     */
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },

    /*
     * Identificador legible utilizado
     * en URLs y búsquedas.
     *
     * Human-readable identifier used
     * in URLs and searches.
     *
     * Ejemplo / Example:
     * erland-well-services
     */
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 120,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    /*
     * Permite desactivar temporalmente
     * una empresa sin eliminarla.
     *
     * Allows a company to be temporarily
     * disabled without deleting it.
     */
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },

    /*
     * Implementa eliminación lógica
     * para conservar el historial.
     *
     * Implements soft deletion
     * to preserve history.
     */
    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
    },

    /*
     * Fecha en que se realizó
     * la eliminación lógica.
     *
     * Date when the company
     * was soft-deleted.
     */
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "companies",
  },
);

/*
 * Cada empresa debe tener
 * un slug único.
 *
 * Every company must have
 * a unique slug.
 */
companySchema.index(
  {
    slug: 1,
  },
  {
    unique: true,
  },
);

/*
 * Optimiza las consultas de empresas
 * activas y no eliminadas.
 *
 * Optimizes queries for active
 * and non-deleted companies.
 */
companySchema.index({
  isActive: 1,
  isDeleted: 1,
});

/*
 * Evita recompilar el modelo durante
 * las pruebas o recargas de desarrollo.
 *
 * Prevents model recompilation during
 * tests or development reloads.
 */
const Company = models.Company || model("Company", companySchema);

export default Company;
