import { describe, expect, it } from "vitest";

import {
  AUDIT_DATA_SOURCE,
  createSurveyAuditInformation,
} from "../src/survey/surveyAuditInformation.js";

import { validateSurveyAuditInformation } from "../src/validation/surveyAuditInformationValidator.js";

describe("Survey audit information validator / Validador de auditoría del survey", () => {
  it("acepta información de auditoría válida / accepts valid audit information", () => {
    const auditInformation = createSurveyAuditInformation({
      createdAt: "2026-07-17T08:00:00",
      createdBy: "Erland Ruiz",
      updatedAt: "2026-07-17T10:30:00",
      updatedBy: "Engineer 02",
      revision: 2,

      dataSource: AUDIT_DATA_SOURCE.IMPORTED_FILE,
      importedFileName: "survey-real-01.csv",
      importedAt: "2026-07-17T08:05:00",

      isLocked: true,
      lockedAt: "2026-07-17T11:00:00",
      lockedBy: "Erland Ruiz",

      changeReason: "Final survey validation",

      softwareVersion: "0.5.0",
      coreVersion: "0.4.0",
      errorModelVersion: "ISCWSA Rev 5",

      checksum: "abc123",
      originalStationCount: 100,
      currentStationCount: 102,
    });

    const result =
      validateSurveyAuditInformation(auditInformation);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("detecta secciones obligatorias faltantes / detects missing required sections", () => {
    const result = validateSurveyAuditInformation({});

    expect(result.isValid).toBe(false);

    expect(result.errors.map((error) => error.code)).toEqual(
      expect.arrayContaining([
        "AUDIT_RECORD_REQUIRED",
        "AUDIT_SOURCE_REQUIRED",
        "AUDIT_LOCK_REQUIRED",
        "AUDIT_CHANGE_REQUIRED",
        "AUDIT_VERSIONS_REQUIRED",
        "AUDIT_INTEGRITY_REQUIRED",
      ]),
    );
  });

  it("detecta Updated At anterior a Created At / detects Updated At earlier than Created At", () => {
    const auditInformation = createSurveyAuditInformation({
      createdAt: "2026-07-17T10:00:00",
      updatedAt: "2026-07-17T09:00:00",
    });

    const result =
      validateSurveyAuditInformation(auditInformation);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "AUDIT_UPDATED_BEFORE_CREATED",
      field: "record.updatedAt",
      message: "Updated date cannot be earlier than created date.",
    });
  });

  it("requiere archivo y fecha para datos importados / requires file and date for imported data", () => {
    const auditInformation = createSurveyAuditInformation({
      dataSource: AUDIT_DATA_SOURCE.IMPORTED_FILE,
      importedFileName: null,
      importedAt: null,
    });

    const result =
      validateSurveyAuditInformation(auditInformation);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "IMPORTED_FILE_NAME_REQUIRED",
      field: "source.importedFileName",
      message: "Imported file name is required for imported data.",
    });

    expect(result.errors).toContainEqual({
      code: "IMPORTED_DATE_REQUIRED",
      field: "source.importedAt",
      message: "Imported date is required for imported data.",
    });
  });

  it("requiere fecha y usuario cuando el survey está bloqueado / requires date and user when the survey is locked", () => {
    const auditInformation = createSurveyAuditInformation({
      isLocked: true,
      lockedAt: null,
      lockedBy: null,
    });

    const result =
      validateSurveyAuditInformation(auditInformation);

    expect(result.isValid).toBe(false);

    expect(result.errors).toContainEqual({
      code: "LOCKED_DATE_REQUIRED",
      field: "lock.lockedAt",
      message: "Locked date is required when the survey is locked.",
    });

    expect(result.errors).toContainEqual({
      code: "LOCKED_BY_REQUIRED",
      field: "lock.lockedBy",
      message: "Locked by is required when the survey is locked.",
    });
  });
});