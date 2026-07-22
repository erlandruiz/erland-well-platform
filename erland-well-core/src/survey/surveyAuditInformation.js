/**
 * Fuentes posibles de los datos del survey.
 * Possible survey data sources.
 */
export const AUDIT_DATA_SOURCE = {
  MANUAL_ENTRY: "manual_entry",
  IMPORTED_FILE: "imported_file",
  COPIED_SURVEY: "copied_survey",
  EXTERNAL_SYSTEM: "external_system",
  UNKNOWN: "unknown",
};

/**
 * Normaliza un texto opcional.
 * Normalizes an optional text value.
 */
function normalizeOptionalText(value) {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : null;
}

/**
 * Crea la información de auditoría de un survey.
 * Creates the audit information for a survey.
 */
export function createSurveyAuditInformation({
  createdAt = null,
  createdBy = null,
  updatedAt = null,
  updatedBy = null,
  revision = 1,

  dataSource = AUDIT_DATA_SOURCE.MANUAL_ENTRY,
  importedFileName = null,
  importedAt = null,

  isLocked = false,
  lockedAt = null,
  lockedBy = null,

  changeReason = null,

  softwareVersion = null,
  coreVersion = null,
  errorModelVersion = null,

  checksum = null,
  originalStationCount = 0,
  currentStationCount = 0,
} = {}) {
  return {
    record: {
      createdAt: normalizeOptionalText(createdAt),
      createdBy: normalizeOptionalText(createdBy),
      updatedAt: normalizeOptionalText(updatedAt),
      updatedBy: normalizeOptionalText(updatedBy),
      revision,
    },

    source: {
      dataSource,
      importedFileName: normalizeOptionalText(importedFileName),
      importedAt: normalizeOptionalText(importedAt),
    },

    lock: {
      isLocked: Boolean(isLocked),
      lockedAt: normalizeOptionalText(lockedAt),
      lockedBy: normalizeOptionalText(lockedBy),
    },

    change: {
      reason: normalizeOptionalText(changeReason),
    },

    versions: {
      softwareVersion: normalizeOptionalText(softwareVersion),
      coreVersion: normalizeOptionalText(coreVersion),
      errorModelVersion: normalizeOptionalText(errorModelVersion),
    },

    integrity: {
      checksum: normalizeOptionalText(checksum),
      originalStationCount,
      currentStationCount,
    },
  };
}

// Audit Information
// ├── Record
// │   ├── Created At
// │   ├── Created By
// │   ├── Updated At
// │   ├── Updated By
// │   └── Revision
// ├── Source
// │   ├── Data Source
// │   ├── Imported File Name
// │   └── Imported At
// ├── Lock
// │   ├── Is Locked
// │   ├── Locked At
// │   └── Locked By
// ├── Change Reason
// ├── Versions
// │   ├── Software Version
// │   ├── Core Version
// │   └── Error Model Version
// └── Integrity
//     ├── Checksum
//     ├── Original Station Count
//     └── Current Station Count