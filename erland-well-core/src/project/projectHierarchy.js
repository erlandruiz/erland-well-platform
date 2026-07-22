/**
 * Normaliza un nombre ingresado por el usuario.
 * Normalizes a name entered by the user.
 */
function normalizeName(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Crea la jerarquía inicial de un proyecto de pozo.
 * Creates the initial hierarchy of a well project.
 *
 * Company
 * └── Project
 *     └── Site
 *         └── Well
 *             └── Wellbore
 *                 ├── Design
 *                 └── Surveys
 */
export function createProjectHierarchy({
  companyName = "",
  projectName = "",
  siteName = "",
  wellName = "",
  wellboreName = "",
  designName = "",
} = {}) {
  return {
    company: {
      name: normalizeName(companyName),

      projects: [
        {
          name: normalizeName(projectName),

          sites: [
            {
              name: normalizeName(siteName),

              wells: [
                {
                  name: normalizeName(wellName),

                  wellbores: [
                    {
                      name: normalizeName(wellboreName),

                      designs: [
                        {
                          name: normalizeName(designName),
                        },
                      ],

                      surveys: [],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  };
}