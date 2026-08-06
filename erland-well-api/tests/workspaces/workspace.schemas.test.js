import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createWorkspaceSchema,
  updateWorkspaceSchema,
} from "../../src/modules/workspaces/workspace.schemas.js";

import {
  WORKSPACE_TRAJECTORY_DISPLAY_MODES,
  WORKSPACE_VIEWER_UNIT_SYSTEMS,
} from "../../src/modules/workspaces/workspace.constants.js";

/*
 * Crea una estación válida reutilizable.
 *
 * Creates a reusable valid survey station.
 */
function createValidStation(
  overrides = {},
) {
  return {
    md:
      1000,

    inc:
      10,

    azi:
      90,

    dateTime:
      "2026-07-30T15:30:00",

    ...overrides,
  };
}

/*
 * Crea un estado válido del Viewer.
 *
 * Creates a valid Viewer state.
 */
function createValidViewerState(
  overrides = {},
) {
  return {
    unitSystem:
      WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET,

    plannedSurveys: [
      createValidStation(),

      createValidStation({
        md:
          1010,

        inc:
          11,

        azi:
          91,

        dateTime:
          "2026-07-30T15:31:00",
      }),
    ],

    actualSurveys: [
      createValidStation({
        dateTime:
          "2026-07-30T15:30:10",
      }),

      createValidStation({
        md:
          1008,

        inc:
          10.8,

        azi:
          90.7,

        dateTime:
          "2026-07-30T15:31:10",
      }),
    ],

    verticalSectionDirection:
      90,

    trajectoryDisplayMode:
      WORKSPACE_TRAJECTORY_DISPLAY_MODES.BOTH,

    ...overrides,
  };
}

/*
 * Crea una solicitud válida para
 * crear un Workspace.
 *
 * Creates a valid request for
 * creating a Workspace.
 */
function createValidPayload(
  overrides = {},
) {
  return {
    name:
      "Talara ER-102",

    viewerState:
      createValidViewerState(),

    ...overrides,
  };
}

/*
 * Busca un issue de Zod utilizando
 * su ruta exacta.
 *
 * Finds a Zod issue using
 * its exact path.
 */
function findIssueByPath(
  result,
  expectedPath,
) {
  if (result.success) {
    return undefined;
  }

  return result.error.issues.find(
    (
      issue,
    ) =>
      JSON.stringify(
        issue.path,
      ) ===
      JSON.stringify(
        expectedPath,
      ),
  );
}

/*
 * Busca un issue utilizando su código.
 *
 * Finds an issue using its code.
 */
function findIssueByCode(
  result,
  expectedCode,
) {
  if (result.success) {
    return undefined;
  }

  return result.error.issues.find(
    (
      issue,
    ) =>
      issue.code ===
      expectedCode,
  );
}

/*
 * Pruebas del contrato de entrada
 * utilizado para crear Workspaces.
 *
 * Tests for the input contract
 * used to create Workspaces.
 */
describe(
  "Workspace creation schema / Esquema de creación de Workspace",
  () => {
    /*
     * Comprueba una solicitud válida,
     * limpieza del nombre y normalización.
     *
     * Checks a valid request,
     * name trimming, and normalization.
     */
it(
  "parses valid data and applies transformations / procesa datos válidos y aplica transformaciones",
      () => {
        const result =
          createWorkspaceSchema.safeParse(
            createValidPayload({
              name:
                "  Talara ER-102  ",

              viewerState:
                createValidViewerState({
                  verticalSectionDirection:
                    "-10",
                }),
            }),
          );

        expect(
          result.success,
        ).toBe(true);

        if (!result.success) {
          return;
        }

        expect(
          result.data.name,
        ).toBe(
          "Talara ER-102",
        );

        expect(
          result.data.viewerState
            .verticalSectionDirection,
        ).toBe(
          350,
        );
      },
    );

    /*
     * Normaliza direcciones positivas,
     * negativas y superiores a 360°.
     *
     * Normalizes positive, negative,
     * and greater-than-360° directions.
     */
it(
  "normalizes any finite Vertical Section Direction / normaliza cualquier dirección finita de sección vertical",
      () => {
        const cases = [
          {
            input:
              0,

            expected:
              0,
          },
          {
            input:
              "90",

            expected:
              90,
          },
          {
            input:
              -10,

            expected:
              350,
          },
          {
            input:
              360,

            expected:
              0,
          },
          {
            input:
              450,

            expected:
              90,
          },
          {
            input:
              -450,

            expected:
              270,
          },
        ];

        for (
          const testCase
          of cases
        ) {
          const result =
            createWorkspaceSchema.safeParse(
              createValidPayload({
                viewerState:
                  createValidViewerState({
                    verticalSectionDirection:
                      testCase.input,
                  }),
              }),
            );

          expect(
            result.success,
          ).toBe(true);

          if (!result.success) {
            continue;
          }

          expect(
            result.data.viewerState
              .verticalSectionDirection,
          ).toBe(
            testCase.expected,
          );
        }
      },
    );

    /*
     * Acepta segundos y milisegundos
     * opcionales.
     *
     * Accepts seconds and optional
     * milliseconds.
     */
it(
  "accepts Date/Time with seconds and optional milliseconds / acepta fecha y hora con segundos y milisegundos opcionales",
      () => {
        const result =
          createWorkspaceSchema.safeParse(
            createValidPayload({
              viewerState:
                createValidViewerState({
                  plannedSurveys: [
                    createValidStation({
                      dateTime:
                        "2026-07-30T15:30:00.4",
                    }),

                    createValidStation({
                      md:
                        1010,

                      dateTime:
                        "2026-07-30T15:30:00.482",
                    }),
                  ],
                }),
            }),
          );

        expect(
          result.success,
        ).toBe(true);
      },
    );

    /*
     * Rechaza direcciones vacías,
     * no numéricas o no finitas.
     *
     * Rejects empty, non-numeric,
     * or non-finite directions.
     */
it(
  "rejects invalid Vertical Section Direction values / rechaza valores inválidos de dirección de sección vertical",
      () => {
        const invalidValues = [
          "",
          "   ",
          "north",
          Number.NaN,
          Number.POSITIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
        ];

        for (
          const invalidValue
          of invalidValues
        ) {
          const result =
            createWorkspaceSchema.safeParse(
              createValidPayload({
                viewerState:
                  createValidViewerState({
                    verticalSectionDirection:
                      invalidValue,
                  }),
              }),
            );

          expect(
            result.success,
          ).toBe(false);

          expect(
            findIssueByPath(
              result,
              [
                "viewerState",
                "verticalSectionDirection",
              ],
            ),
          ).toBeDefined();
        }
      },
    );

    /*
     * Rechaza unidades y modos
     * desconocidos.
     *
     * Rejects unknown unit systems
     * and display modes.
     */
it(
  "rejects unsupported Viewer options / rechaza opciones no compatibles del Viewer",
      () => {
        const result =
          createWorkspaceSchema.safeParse(
            createValidPayload({
              viewerState:
                createValidViewerState({
                  unitSystem:
                    "yards",

                  trajectoryDisplayMode:
                    "comparison",
                }),
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        expect(
          findIssueByPath(
            result,
            [
              "viewerState",
              "unitSystem",
            ],
          ),
        ).toBeDefined();

        expect(
          findIssueByPath(
            result,
            [
              "viewerState",
              "trajectoryDisplayMode",
            ],
          ),
        ).toBeDefined();
      },
    );

    /*
     * Impide que el cliente controle
     * campos internos del backend.
     *
     * Prevents the client from controlling
     * internal backend fields.
     */
it(
  "rejects backend-controlled top-level fields / rechaza campos principales controlados por el backend",
      () => {
        const result =
          createWorkspaceSchema.safeParse({
            ...createValidPayload(),

            companyId:
              "507f1f77bcf86cd799439011",

            createdBy:
              "507f1f77bcf86cd799439012",

            updatedBy:
              "507f1f77bcf86cd799439013",

            schemaVersion:
              999,

            coreVersion:
              "999.0.0",

            isDeleted:
              true,
          });

        expect(
          result.success,
        ).toBe(false);

        expect(
          findIssueByCode(
            result,
            "unrecognized_keys",
          ),
        ).toBeDefined();
      },
    );

    /*
     * Rechaza resultados calculados
     * enviados dentro de una estación.
     *
     * Rejects calculated results
     * submitted inside a station.
     */
it(
  "rejects calculated trajectory fields / rechaza campos calculados de trayectoria",
      () => {
        const result =
          createWorkspaceSchema.safeParse(
            createValidPayload({
              viewerState:
                createValidViewerState({
                  plannedSurveys: [
                    createValidStation({
                      tvd:
                        999,

                      north:
                        15,

                      east:
                        10,

                      dls:
                        1.5,

                      verticalSection:
                        18,
                    }),
                  ],
                }),
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        expect(
          findIssueByCode(
            result,
            "unrecognized_keys",
          ),
        ).toBeDefined();
      },
    );

    /*
     * Valida la longitud mínima
     * y máxima del nombre.
     *
     * Validates the minimum
     * and maximum name length.
     */
it(
  "validates Workspace name length / valida la longitud del nombre del Workspace",
      () => {
        const invalidNames = [
          "",
          " ",
          "A",
          "X".repeat(
            161,
          ),
        ];

        for (
          const invalidName
          of invalidNames
        ) {
          const result =
            createWorkspaceSchema.safeParse(
              createValidPayload({
                name:
                  invalidName,
              }),
            );

          expect(
            result.success,
          ).toBe(false);

          expect(
            findIssueByPath(
              result,
              [
                "name",
              ],
            ),
          ).toBeDefined();
        }
      },
    );

    /*
     * Planned y Actual deben contener
     * al menos una estación.
     *
     * Planned and Actual must contain
     * at least one station.
     */
it(
  "requires at least one station in each trajectory / requiere al menos una estación en cada trayectoria",
      () => {
        const result =
          createWorkspaceSchema.safeParse(
            createValidPayload({
              viewerState:
                createValidViewerState({
                  plannedSurveys:
                    [],

                  actualSurveys:
                    [],
                }),
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        expect(
          findIssueByPath(
            result,
            [
              "viewerState",
              "plannedSurveys",
            ],
          ),
        ).toBeDefined();

        expect(
          findIssueByPath(
            result,
            [
              "viewerState",
              "actualSurveys",
            ],
          ),
        ).toBeDefined();
      },
    );

    /*
     * Rechaza valores técnicos
     * fuera de sus límites.
     *
     * Rejects technical values
     * outside their limits.
     */
it(
  "rejects survey values outside their allowed ranges / rechaza valores de survey fuera de sus rangos permitidos",
      () => {
        const invalidCases = [
          {
            field:
              "md",

            value:
              -0.01,
          },
          {
            field:
              "inc",

            value:
              -0.01,
          },
          {
            field:
              "inc",

            value:
              180.01,
          },
          {
            field:
              "azi",

            value:
              -0.01,
          },
          {
            field:
              "azi",

            value:
              360,
          },
        ];

        for (
          const invalidCase
          of invalidCases
        ) {
          const result =
            createWorkspaceSchema.safeParse(
              createValidPayload({
                viewerState:
                  createValidViewerState({
                    plannedSurveys: [
                      createValidStation({
                        [invalidCase.field]:
                          invalidCase.value,
                      }),
                    ],
                  }),
              }),
            );

          expect(
            result.success,
          ).toBe(false);

          expect(
            findIssueByPath(
              result,
              [
                "viewerState",
                "plannedSurveys",
                0,
                invalidCase.field,
              ],
            ),
          ).toBeDefined();
        }
      },
    );

    /*
     * Rechaza valores infinitos
     * o NaN en las estaciones.
     *
     * Rejects infinite or NaN
     * survey station values.
     */
it(
  "rejects non-finite survey numeric values / rechaza valores numéricos no finitos del survey",
      () => {
        const invalidValues = [
          Number.NaN,
          Number.POSITIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
        ];

        const fields = [
          "md",
          "inc",
          "azi",
        ];

        for (
          const field
          of fields
        ) {
          for (
            const invalidValue
            of invalidValues
          ) {
            const result =
              createWorkspaceSchema.safeParse(
                createValidPayload({
                  viewerState:
                    createValidViewerState({
                      plannedSurveys: [
                        createValidStation({
                          [field]:
                            invalidValue,
                        }),
                      ],
                    }),
                }),
              );

            expect(
              result.success,
            ).toBe(false);

            expect(
              findIssueByPath(
                result,
                [
                  "viewerState",
                  "plannedSurveys",
                  0,
                  field,
                ],
              ),
            ).toBeDefined();
          }
        }
      },
    );

    /*
     * Rechaza formatos y fechas
     * de calendario inválidos.
     *
     * Rejects invalid formats
     * and calendar dates.
     */
it(
  "rejects invalid survey Date/Time values / rechaza valores inválidos de fecha y hora del survey",
      () => {
        const invalidDateTimes = [
          "2026-07-30T15:30",
          "30/07/2026 15:30:00",
          "2026-02-30T15:30:00",
          "2026-07-30T24:00:00",
          "2026-07-30T15:60:00",
          "2026-07-30T15:30:60",
          "2026-07-30T15:30:00.1234",
        ];

        for (
          const invalidDateTime
          of invalidDateTimes
        ) {
          const result =
            createWorkspaceSchema.safeParse(
              createValidPayload({
                viewerState:
                  createValidViewerState({
                    plannedSurveys: [
                      createValidStation({
                        dateTime:
                          invalidDateTime,
                      }),
                    ],
                  }),
              }),
            );

          expect(
            result.success,
          ).toBe(false);

          expect(
            findIssueByPath(
              result,
              [
                "viewerState",
                "plannedSurveys",
                0,
                "dateTime",
              ],
            ),
          ).toBeDefined();
        }
      },
    );

    /*
     * MD debe aumentar estrictamente
     * entre estaciones.
     *
     * MD must increase strictly
     * between stations.
     */
it(
  "requires strictly increasing MD values / requiere valores de MD estrictamente crecientes",
      () => {
        const result =
          createWorkspaceSchema.safeParse(
            createValidPayload({
              viewerState:
                createValidViewerState({
                  plannedSurveys: [
                    createValidStation({
                      md:
                        1000,
                    }),

                    createValidStation({
                      md:
                        1000,

                      dateTime:
                        "2026-07-30T15:31:00",
                    }),
                  ],
                }),
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        const issue =
          findIssueByPath(
            result,
            [
              "viewerState",
              "plannedSurveys",
              1,
              "md",
            ],
          );

        expect(
          issue,
        ).toBeDefined();

        expect(
          issue?.message,
        ).toBe(
          "Survey MD values must increase strictly between stations.",
        );
      },
    );

    /*
     * Date/Time debe aumentar
     * estrictamente entre estaciones.
     *
     * Date/Time must increase
     * strictly between stations.
     */
it(
  "requires strictly increasing Date/Time values / requiere valores de fecha y hora estrictamente crecientes",
      () => {
        const result =
          createWorkspaceSchema.safeParse(
            createValidPayload({
              viewerState:
                createValidViewerState({
                  plannedSurveys: [
                    createValidStation({
                      dateTime:
                        "2026-07-30T15:30:10",
                    }),

                    createValidStation({
                      md:
                        1010,

                      dateTime:
                        "2026-07-30T15:30:05",
                    }),
                  ],
                }),
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        const issue =
          findIssueByPath(
            result,
            [
              "viewerState",
              "plannedSurveys",
              1,
              "dateTime",
            ],
          );

        expect(
          issue,
        ).toBeDefined();

        expect(
          issue?.message,
        ).toBe(
          "Survey Date/Time values must increase strictly between stations.",
        );
      },
    );

    /*
     * Rechaza dos representaciones
     * del mismo instante.
     *
     * Rejects two representations
     * of the same instant.
     */
it(
  "rejects equivalent Date/Time millisecond representations / rechaza representaciones equivalentes de milisegundos en fecha y hora",
      () => {
        const result =
          createWorkspaceSchema.safeParse(
            createValidPayload({
              viewerState:
                createValidViewerState({
                  plannedSurveys: [
                    createValidStation({
                      dateTime:
                        "2026-07-30T15:30:00.4",
                    }),

                    createValidStation({
                      md:
                        1010,

                      dateTime:
                        "2026-07-30T15:30:00.400",
                    }),
                  ],
                }),
            }),
          );

        expect(
          result.success,
        ).toBe(false);

        const issue =
          findIssueByPath(
            result,
            [
              "viewerState",
              "plannedSurveys",
              1,
              "dateTime",
            ],
          );

        expect(
          issue,
        ).toBeDefined();

        expect(
          issue?.message,
        ).toBe(
          "Survey Date/Time values must increase strictly between stations.",
        );
      },
    );
  },
);

/*
 * Pruebas del contrato de entrada utilizado
 * para actualizar parcialmente Workspaces.
 *
 * Tests for the input contract used
 * to partially update Workspaces.
 */
describe(
  "Workspace update schema / Esquema de actualización de Workspace",
  () => {
    /*
     * Permite modificar solamente el nombre
     * y aplica la limpieza de espacios.
     *
     * Allows updating only the name
     * and applies whitespace trimming.
     */
    it(
      "accepts and normalizes a name-only update / acepta y normaliza una actualización solamente del nombre",
      () => {
        const result =
          updateWorkspaceSchema.safeParse({
            name:
              "  Talara ER-102 Updated  ",
          });

        expect(
          result.success,
        ).toBe(
          true,
        );

        if (
          !result.success
        ) {
          return;
        }

        expect(
          result.data,
        ).toEqual({
          name:
            "Talara ER-102 Updated",
        });

        expect(
          result.data,
        ).not.toHaveProperty(
          "viewerState",
        );
      },
    );

    /*
     * Permite modificar solamente el estado
     * completo del Viewer.
     *
     * Allows updating only the complete
     * Viewer state.
     */
    it(
      "accepts a Viewer-state-only update and normalizes its direction / acepta una actualización solamente del estado del Viewer y normaliza su dirección",
      () => {
        const result =
          updateWorkspaceSchema.safeParse({
            viewerState:
              createValidViewerState({
                verticalSectionDirection:
                  "-10",
              }),
          });

        expect(
          result.success,
        ).toBe(
          true,
        );

        if (
          !result.success
        ) {
          return;
        }

        expect(
          result.data,
        ).not.toHaveProperty(
          "name",
        );

        expect(
          result.data
            .viewerState
            .verticalSectionDirection,
        ).toBe(
          350,
        );
      },
    );

    /*
     * PATCH debe contener al menos
     * un campo permitido.
     *
     * PATCH must contain at least
     * one allowed field.
     */
    it(
      "rejects an empty Workspace update / rechaza una actualización vacía del Workspace",
      () => {
        const result =
          updateWorkspaceSchema.safeParse(
            {},
          );

        expect(
          result.success,
        ).toBe(
          false,
        );

        const issue =
          findIssueByPath(
            result,
            [],
          );

        expect(
          issue,
        ).toBeDefined();

        expect(
          issue?.message,
        ).toBe(
          "At least one Workspace field must be provided.",
        );
      },
    );

    /*
     * Impide actualizar campos administrados
     * exclusivamente por el backend.
     *
     * Prevents updating fields managed
     * exclusively by the backend.
     */
    it(
      "rejects backend-controlled update fields / rechaza campos de actualización controlados por el backend",
      () => {
        const result =
          updateWorkspaceSchema.safeParse({
            name:
              "Talara ER-102 Updated",

            companyId:
              "507f1f77bcf86cd799439011",

            createdBy:
              "507f1f77bcf86cd799439012",

            updatedBy:
              "507f1f77bcf86cd799439013",

            schemaVersion:
              999,

            coreVersion:
              "999.0.0",

            isDeleted:
              true,

            deletedAt:
              "2026-08-04T12:00:00.000Z",

            deletedBy:
              "507f1f77bcf86cd799439014",
          });

        expect(
          result.success,
        ).toBe(
          false,
        );

        expect(
          findIssueByCode(
            result,
            "unrecognized_keys",
          ),
        ).toBeDefined();
      },
    );

    /*
     * viewerState es opcional, pero cuando
     * se envía debe estar completo.
     *
     * viewerState is optional, but when
     * submitted it must be complete.
     */
    it(
      "rejects an incomplete Viewer state update / rechaza una actualización incompleta del estado del Viewer",
      () => {
        const result =
          updateWorkspaceSchema.safeParse({
            viewerState: {
              unitSystem:
                WORKSPACE_VIEWER_UNIT_SYSTEMS.FEET,

              verticalSectionDirection:
                90,
            },
          });

        expect(
          result.success,
        ).toBe(
          false,
        );

        expect(
          findIssueByPath(
            result,
            [
              "viewerState",
              "plannedSurveys",
            ],
          ),
        ).toBeDefined();

        expect(
          findIssueByPath(
            result,
            [
              "viewerState",
              "actualSurveys",
            ],
          ),
        ).toBeDefined();

        expect(
          findIssueByPath(
            result,
            [
              "viewerState",
              "trajectoryDisplayMode",
            ],
          ),
        ).toBeDefined();
      },
    );

    /*
     * Las mismas reglas técnicas del esquema
     * de creación también se aplican al PATCH.
     *
     * The same technical rules from the creation
     * schema also apply to PATCH.
     */
    it(
      "rejects invalid survey data in a Viewer state update / rechaza datos de survey inválidos en una actualización del estado del Viewer",
      () => {
        const result =
          updateWorkspaceSchema.safeParse({
            viewerState:
              createValidViewerState({
                plannedSurveys: [
                  createValidStation({
                    md:
                      1000,
                  }),

                  createValidStation({
                    md:
                      1000,

                    dateTime:
                      "2026-07-30T15:31:00",
                  }),
                ],

                actualSurveys: [
                  createValidStation({
                    tvd:
                      999,
                  }),
                ],
              }),
          });

        expect(
          result.success,
        ).toBe(
          false,
        );

        /*
         * Planned contiene MD repetido.
         *
         * Planned contains a repeated MD.
         */
        expect(
          findIssueByPath(
            result,
            [
              "viewerState",
              "plannedSurveys",
              1,
              "md",
            ],
          ),
        ).toBeDefined();

        /*
         * Actual contiene un resultado calculado
         * que no debe persistirse.
         *
         * Actual contains a calculated result
         * that must not be persisted.
         */
        expect(
          findIssueByCode(
            result,
            "unrecognized_keys",
          ),
        ).toBeDefined();
      },
    );
  },
);