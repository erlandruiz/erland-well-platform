import { describe, expect, it } from "vitest";

import { createSurveyAuditInformation } from "../src/survey/surveyAuditInformation.js";
import { createSurveyConfiguration } from "../src/survey/surveyConfiguration.js";
import { createSurveyProperties } from "../src/survey/surveyProperties.js";
import { createSurveyTieOn } from "../src/survey/surveyTieOn.js";
import { createSurveyValidationSettings } from "../src/survey/surveyValidationSettings.js";

describe("Survey configuration / Configuración completa del survey", () => {
  it("crea las cuatro secciones predeterminadas / creates the four default sections", () => {
    const configuration = createSurveyConfiguration();

    expect(configuration.general).toEqual(
      createSurveyProperties(),
    );

    expect(configuration.tieOn).toEqual(
      createSurveyTieOn(),
    );

    expect(configuration.validation).toEqual(
      createSurveyValidationSettings(),
    );

    expect(configuration.auditInformation).toEqual(
      createSurveyAuditInformation(),
    );
  });

  it("utiliza las secciones proporcionadas / uses the provided sections", () => {
    const general = createSurveyProperties({
      name: "Survey Real 01",
      company: "Erland Well",
    });

    const tieOn = createSurveyTieOn({
      point: {
        md: 100,
        inc: 5,
        azi: 90,
        tvd: 99.8,
        north: 2,
        east: 3,
      },
    });

    const validation = createSurveyValidationSettings({
      maximumSurveyInterval: 100,
      maximumDlsWarning: 3,
    });

    const auditInformation = createSurveyAuditInformation({
      createdBy: "Erland Ruiz",
      revision: 2,
    });

    const configuration = createSurveyConfiguration({
      general,
      tieOn,
      validation,
      auditInformation,
    });

    expect(configuration.general).toBe(general);
    expect(configuration.tieOn).toBe(tieOn);
    expect(configuration.validation).toBe(validation);
    expect(configuration.auditInformation).toBe(
      auditInformation,
    );
  });

  it("completa únicamente las secciones faltantes / fills only the missing sections", () => {
    const general = createSurveyProperties({
      name: "Survey Plan 01",
    });

    const configuration = createSurveyConfiguration({
      general,
    });

    expect(configuration.general).toBe(general);

    expect(configuration.tieOn).toEqual(
      createSurveyTieOn(),
    );

    expect(configuration.validation).toEqual(
      createSurveyValidationSettings(),
    );

    expect(configuration.auditInformation).toEqual(
      createSurveyAuditInformation(),
    );
  });
});