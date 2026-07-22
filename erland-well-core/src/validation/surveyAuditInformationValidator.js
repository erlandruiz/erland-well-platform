import { AUDIT_DATA_SOURCE } from "../survey/surveyAuditInformation.js";

const VALID_DATA_SOURCES = new Set(
  Object.values(AUDIT_DATA_SOURCE),
);

/**
 * Verifica que un valor sea texto no vacío.
 * Checks whether a value is a non-empty string.
 */
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Verifica que un valor sea null o texto no vacío.
 * Checks whether a value is null or a non-empty string.
 */
function isOptionalText(value) {
  return value === null || isNonEmptyString(value);
}

/**
 * Verifica que un valor sea un entero no negativo.
 * Checks whether a value is a non-negative integer.
 */
function isNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= 0;
}

/**
 * Convierte una fecha local ISO en milisegundos.
 * Converts a local ISO date-time into milliseconds.
 */
function parseLocalDateTime(value) {
  if (typeof value !== "string") {
    return null;
  }

  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/,
  );

  if (!match) {
    return null;
  }

  const [, year, month, day, hour, minute, second = "0"] = match;

  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  );

  const isValid =
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day) &&
    date.getHours() === Number(hour) &&
    date.getMinutes() === Number(minute) &&
    date.getSeconds() === Number(second);

  return isValid ? date.getTime() : null;
}

/**
 * Agrega un error estructurado.
 * Adds a structured validation error.
 */
function addError(errors, code, field, message) {
  errors.push({
    code,
    field,
    message,
  });
}

/**
 * Valida la información de auditoría de un survey.
 * Validates survey audit information.
 */
export function validateSurveyAuditInformation(auditInformation) {
  const errors = [];
  const warnings = [];

  if (!auditInformation || typeof auditInformation !== "object") {
    addError(
      errors,
      "INVALID_SURVEY_AUDIT_INFORMATION",
      "auditInformation",
      "Survey audit information must be an object.",
    );

    return {
      isValid: false,
      errors,
      warnings,
    };
  }

  const {
    record,
    source,
    lock,
    change,
    versions,
    integrity,
  } = auditInformation;

  if (!record || typeof record !== "object") {
    addError(
      errors,
      "AUDIT_RECORD_REQUIRED",
      "record",
      "Audit record information is required.",
    );
  } else {
    const createdTimestamp =
      record.createdAt === null
        ? null
        : parseLocalDateTime(record.createdAt);

    const updatedTimestamp =
      record.updatedAt === null
        ? null
        : parseLocalDateTime(record.updatedAt);

    if (
      record.createdAt !== null &&
      createdTimestamp === null
    ) {
      addError(
        errors,
        "INVALID_AUDIT_CREATED_DATE",
        "record.createdAt",
        "Created date must use YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss.",
      );
    }

    if (
      record.updatedAt !== null &&
      updatedTimestamp === null
    ) {
      addError(
        errors,
        "INVALID_AUDIT_UPDATED_DATE",
        "record.updatedAt",
        "Updated date must use YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss.",
      );
    }

    if (
      createdTimestamp !== null &&
      updatedTimestamp !== null &&
      updatedTimestamp < createdTimestamp
    ) {
      addError(
        errors,
        "AUDIT_UPDATED_BEFORE_CREATED",
        "record.updatedAt",
        "Updated date cannot be earlier than created date.",
      );
    }

    if (!isOptionalText(record.createdBy)) {
      addError(
        errors,
        "INVALID_AUDIT_CREATED_BY",
        "record.createdBy",
        "Created by must be a non-empty string or null.",
      );
    }

    if (!isOptionalText(record.updatedBy)) {
      addError(
        errors,
        "INVALID_AUDIT_UPDATED_BY",
        "record.updatedBy",
        "Updated by must be a non-empty string or null.",
      );
    }

    if (!Number.isInteger(record.revision) || record.revision < 1) {
      addError(
        errors,
        "INVALID_AUDIT_REVISION",
        "record.revision",
        "Audit revision must be an integer greater than or equal to 1.",
      );
    }
  }

  if (!source || typeof source !== "object") {
    addError(
      errors,
      "AUDIT_SOURCE_REQUIRED",
      "source",
      "Audit source information is required.",
    );
  } else {
    if (!VALID_DATA_SOURCES.has(source.dataSource)) {
      addError(
        errors,
        "INVALID_AUDIT_DATA_SOURCE",
        "source.dataSource",
        "Audit data source is invalid.",
      );
    }

    if (!isOptionalText(source.importedFileName)) {
      addError(
        errors,
        "INVALID_IMPORTED_FILE_NAME",
        "source.importedFileName",
        "Imported file name must be a non-empty string or null.",
      );
    }

    if (
      source.importedAt !== null &&
      parseLocalDateTime(source.importedAt) === null
    ) {
      addError(
        errors,
        "INVALID_IMPORTED_DATE",
        "source.importedAt",
        "Imported date must use YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss.",
      );
    }

    if (source.dataSource === AUDIT_DATA_SOURCE.IMPORTED_FILE) {
      if (!isNonEmptyString(source.importedFileName)) {
        addError(
          errors,
          "IMPORTED_FILE_NAME_REQUIRED",
          "source.importedFileName",
          "Imported file name is required for imported data.",
        );
      }

      if (source.importedAt === null) {
        addError(
          errors,
          "IMPORTED_DATE_REQUIRED",
          "source.importedAt",
          "Imported date is required for imported data.",
        );
      }
    }
  }

  if (!lock || typeof lock !== "object") {
    addError(
      errors,
      "AUDIT_LOCK_REQUIRED",
      "lock",
      "Audit lock information is required.",
    );
  } else {
    if (typeof lock.isLocked !== "boolean") {
      addError(
        errors,
        "INVALID_AUDIT_LOCK_SETTING",
        "lock.isLocked",
        "Audit lock setting must be boolean.",
      );
    }

    if (
      lock.lockedAt !== null &&
      parseLocalDateTime(lock.lockedAt) === null
    ) {
      addError(
        errors,
        "INVALID_LOCKED_DATE",
        "lock.lockedAt",
        "Locked date must use YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss.",
      );
    }

    if (!isOptionalText(lock.lockedBy)) {
      addError(
        errors,
        "INVALID_LOCKED_BY",
        "lock.lockedBy",
        "Locked by must be a non-empty string or null.",
      );
    }

    if (lock.isLocked === true) {
      if (lock.lockedAt === null) {
        addError(
          errors,
          "LOCKED_DATE_REQUIRED",
          "lock.lockedAt",
          "Locked date is required when the survey is locked.",
        );
      }

      if (!isNonEmptyString(lock.lockedBy)) {
        addError(
          errors,
          "LOCKED_BY_REQUIRED",
          "lock.lockedBy",
          "Locked by is required when the survey is locked.",
        );
      }
    }
  }

  if (!change || typeof change !== "object") {
    addError(
      errors,
      "AUDIT_CHANGE_REQUIRED",
      "change",
      "Audit change information is required.",
    );
  } else if (!isOptionalText(change.reason)) {
    addError(
      errors,
      "INVALID_CHANGE_REASON",
      "change.reason",
      "Change reason must be a non-empty string or null.",
    );
  }

  if (!versions || typeof versions !== "object") {
    addError(
      errors,
      "AUDIT_VERSIONS_REQUIRED",
      "versions",
      "Audit version information is required.",
    );
  } else {
    const versionFields = [
      ["softwareVersion", versions.softwareVersion],
      ["coreVersion", versions.coreVersion],
      ["errorModelVersion", versions.errorModelVersion],
    ];

    for (const [field, value] of versionFields) {
      if (!isOptionalText(value)) {
        addError(
          errors,
          "INVALID_AUDIT_VERSION",
          `versions.${field}`,
          `${field} must be a non-empty string or null.`,
        );
      }
    }
  }

  if (!integrity || typeof integrity !== "object") {
    addError(
      errors,
      "AUDIT_INTEGRITY_REQUIRED",
      "integrity",
      "Audit integrity information is required.",
    );
  } else {
    if (!isOptionalText(integrity.checksum)) {
      addError(
        errors,
        "INVALID_AUDIT_CHECKSUM",
        "integrity.checksum",
        "Checksum must be a non-empty string or null.",
      );
    }

    if (!isNonNegativeInteger(integrity.originalStationCount)) {
      addError(
        errors,
        "INVALID_ORIGINAL_STATION_COUNT",
        "integrity.originalStationCount",
        "Original station count must be a non-negative integer.",
      );
    }

    if (!isNonNegativeInteger(integrity.currentStationCount)) {
      addError(
        errors,
        "INVALID_CURRENT_STATION_COUNT",
        "integrity.currentStationCount",
        "Current station count must be a non-negative integer.",
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

// - Fechas Created, Updated, Imported y Locked
// - Updated no puede ser anterior a Created
// - Revision debe comenzar en 1
// - Data Source válido
// - Archivo y fecha obligatorios cuando el survey fue importado
// - Locked At y Locked By obligatorios cuando está bloqueado
// - Versiones opcionales válidas
// - Station Count como entero no negativo
// - Checksum opcional