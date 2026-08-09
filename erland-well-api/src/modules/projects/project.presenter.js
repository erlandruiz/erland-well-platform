/*
 * Convierte el sistema de referencia
 * geográfica persistente en información
 * pública.
 *
 * Converts the persistent geographic
 * reference system into public information.
 */
function createPublicGeographicReferenceSystem(
  geographicReferenceSystem,
) {
  return {
    geodeticSystem:
      geographicReferenceSystem
        .geodeticSystem,

    geodeticDatum:
      geographicReferenceSystem
        .geodeticDatum,

    mapZone:
      geographicReferenceSystem
        .mapZone,
  };
}

/*
 * Convierte un documento persistente
 * en un Project público.
 *
 * Converts a persistent document
 * into a public Project.
 *
 * No expone campos internos utilizados
 * para eliminación lógica.
 *
 * It does not expose internal fields used
 * for soft deletion.
 */
export function createPublicProject(
  project,
) {
  return {
    /*
     * Identificador público del Project.
     *
     * Public Project identifier.
     */
    id:
      project._id.toString(),

    /*
     * Nombre visible.
     *
     * Visible name.
     */
    name:
      project.name,

    /*
     * Empresa propietaria.
     *
     * Owning company.
     */
    companyId:
      project.companyId.toString(),

    /*
     * Sistema de referencia geográfica.
     *
     * Geographic reference system.
     */
    geographicReferenceSystem:
      createPublicGeographicReferenceSystem(
        project
          .geographicReferenceSystem,
      ),

    /*
     * Auditoría pública básica.
     *
     * Basic public audit information.
     */
    createdBy:
      project.createdBy.toString(),

    updatedBy:
      project.updatedBy.toString(),

    /*
     * Versión de estructura persistente.
     *
     * Persistent structure version.
     */
    schemaVersion:
      project.schemaVersion,

    /*
     * Timestamps gestionados por Mongoose.
     *
     * Timestamps managed by Mongoose.
     */
    createdAt:
      project.createdAt,

    updatedAt:
      project.updatedAt,
  };
}