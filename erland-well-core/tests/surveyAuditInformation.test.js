import { describe, expect, it } from "vitest";

import {
  AUDIT_DATA_SOURCE,
  createSurveyAuditInformation,
} from "../src/survey/surveyAuditInformation.js";

describe("Survey audit information / Información de auditoría del survey", () => {
  it("crea una auditoría completa / creates complete audit information", () => {
    const auditInformation = createSurveyAuditInformation({
      createdAt: "2026-07-17T08:00:00",
      createdBy: "Erland Ruiz",
      updatedAt: "2026-07-17T10:30:00",
      updatedBy: "Engineer 02",
      revision: 3,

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

    expect(auditInformation.record).toEqual({
      createdAt: "2026-07-17T08:00:00",
      createdBy: "Erland Ruiz",
      updatedAt: "2026-07-17T10:30:00",
      updatedBy: "Engineer 02",
      revision: 3,
    });

    expect(auditInformation.source).toEqual({
      dataSource: AUDIT_DATA_SOURCE.IMPORTED_FILE,
      importedFileName: "survey-real-01.csv",
      importedAt: "2026-07-17T08:05:00",
    });

    expect(auditInformation.lock).toEqual({
      isLocked: true,
      lockedAt: "2026-07-17T11:00:00",
      lockedBy: "Erland Ruiz",
    });

    expect(auditInformation.change).toEqual({
      reason: "Final survey validation",
    });

    expect(auditInformation.versions).toEqual({
      softwareVersion: "0.5.0",
      coreVersion: "0.4.0",
      errorModelVersion: "ISCWSA Rev 5",
    });

    expect(auditInformation.integrity).toEqual({
      checksum: "abc123",
      originalStationCount: 100,
      currentStationCount: 102,
    });
  });

  it("normaliza textos opcionales / normalizes optional text values", () => {
    const auditInformation = createSurveyAuditInformation({
      createdBy: "  Erland Ruiz  ",
      importedFileName: "  survey.csv  ",
      changeReason: "   ",
      checksum: "",
    });

    expect(auditInformation.record.createdBy).toBe("Erland Ruiz");
    expect(auditInformation.source.importedFileName).toBe("survey.csv");
    expect(auditInformation.change.reason).toBeNull();
    expect(auditInformation.integrity.checksum).toBeNull();
  });

  it("usa valores predeterminados seguros / uses safe default values", () => {
    const auditInformation = createSurveyAuditInformation();

    expect(auditInformation.record).toEqual({
      createdAt: null,
      createdBy: null,
      updatedAt: null,
      updatedBy: null,
      revision: 1,
    });

    expect(auditInformation.source).toEqual({
      dataSource: AUDIT_DATA_SOURCE.MANUAL_ENTRY,
      importedFileName: null,
      importedAt: null,
    });

    expect(auditInformation.lock).toEqual({
      isLocked: false,
      lockedAt: null,
      lockedBy: null,
    });

    expect(auditInformation.integrity).toEqual({
      checksum: null,
      originalStationCount: 0,
      currentStationCount: 0,
    });
  });
});