import { describe, expect, it } from "vitest";
import { createProjectHierarchy } from "../src/project/projectHierarchy.js";

describe("Project hierarchy / Jerarquía del proyecto", () => {
  it("crea la jerarquía completa del proyecto / creates the complete project hierarchy", () => {
    const hierarchy = createProjectHierarchy({
      companyName: "Erland Energy",
      projectName: "Proyecto Talara",
      siteName: "Plataforma Norte",
      wellName: "Pozo ER-01",
      wellboreName: "ER-01 Main",
      designName: "Plan Original",
    });

    expect(hierarchy.company.name).toBe("Erland Energy");

    const project = hierarchy.company.projects[0];
    expect(project.name).toBe("Proyecto Talara");

    const site = project.sites[0];
    expect(site.name).toBe("Plataforma Norte");

    const well = site.wells[0];
    expect(well.name).toBe("Pozo ER-01");

    const wellbore = well.wellbores[0];
    expect(wellbore.name).toBe("ER-01 Main");

    expect(wellbore.designs[0].name).toBe("Plan Original");
    expect(wellbore.surveys).toEqual([]);
  });

  it("elimina espacios adicionales de los nombres / trims additional spaces from names", () => {
    const hierarchy = createProjectHierarchy({
      companyName: "  Erland Energy  ",
      projectName: "  Proyecto Talara  ",
      siteName: "  Plataforma Norte  ",
      wellName: "  Pozo ER-01  ",
      wellboreName: "  ER-01 Main  ",
      designName: "  Plan Original  ",
    });

    expect(hierarchy.company.name).toBe("Erland Energy");
    expect(hierarchy.company.projects[0].name).toBe("Proyecto Talara");
    expect(hierarchy.company.projects[0].sites[0].name).toBe(
      "Plataforma Norte",
    );
  });
});