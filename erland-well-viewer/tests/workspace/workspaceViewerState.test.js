import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createViewerProjectFromWorkspace,
  createWorkspaceViewerState,
} from "../../src/workspace/workspaceViewerState.js";

/*
 * Crea una estación con datos originales
 * y resultados calculados adicionales.
 *
 * Creates a station with original input data
 * and additional calculated results.
 */
function createCalculatedStation(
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

    /*
     * Estos campos son resultados calculados
     * y no deben enviarse a la API.
     *
     * These fields are calculated results
     * and must not be sent to the API.
     */
    tvd:
      995,

    north:
      15,

    east:
      10,

    dls:
      1.5,

    verticalSection:
      18,

    ...overrides,
  };
}

/*
 * Crea un viewerState válido reutilizable.
 *
 * Creates a reusable valid viewerState.
 */
function createValidViewerState() {
  return {
    unitSystem:
      "feet",

    plannedSurveys: [
      createCalculatedStation(),

      createCalculatedStation({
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
      createCalculatedStation({
        dateTime:
          "2026-07-30T15:30:10",
      }),

      createCalculatedStation({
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
      "both",
  };
}

/*
 * Pruebas de transformación entre el estado
 * del Viewer y el contrato de la API.
 *
 * Transformation tests between the Viewer state
 * and the API contract.
 */
describe(
  "Workspace Viewer state / Estado del Viewer del Workspace",
  () => {
    /*
     * Comprueba que solamente se conserven
     * los datos originales del survey.
     *
     * Checks that only original survey
     * input data is preserved.
     */
    it(
      "removes calculated trajectory fields before saving / elimina campos calculados de trayectoria antes de guardar",
      () => {
        const viewerState =
          createValidViewerState();

        const result =
          createWorkspaceViewerState(
            viewerState,
          );

        expect(
          result.plannedSurveys[0],
        ).toEqual({
          md:
            1000,

          inc:
            10,

          azi:
            90,

          dateTime:
            "2026-07-30T15:30:00",
        });

        expect(
          result.plannedSurveys[0],
        ).not.toHaveProperty(
          "tvd",
        );

        expect(
          result.plannedSurveys[0],
        ).not.toHaveProperty(
          "north",
        );

        expect(
          result.plannedSurveys[0],
        ).not.toHaveProperty(
          "east",
        );

        expect(
          result.plannedSurveys[0],
        ).not.toHaveProperty(
          "dls",
        );

        expect(
          result.plannedSurveys[0],
        ).not.toHaveProperty(
          "verticalSection",
        );
      },
    );

    /*
     * Comprueba que el contrato técnico completo
     * sea construido correctamente.
     *
     * Checks that the complete technical contract
     * is built correctly.
     */
    it(
      "builds the complete API Viewer state / construye el estado completo del Viewer para la API",
      () => {
        const sourceViewerState =
          createValidViewerState();

        const result =
          createWorkspaceViewerState(
            sourceViewerState,
          );

        expect(
          result,
        ).toEqual({
          unitSystem:
            "feet",

          plannedSurveys: [
            {
              md:
                1000,

              inc:
                10,

              azi:
                90,

              dateTime:
                "2026-07-30T15:30:00",
            },

            {
              md:
                1010,

              inc:
                11,

              azi:
                91,

              dateTime:
                "2026-07-30T15:31:00",
            },
          ],

          actualSurveys: [
            {
              md:
                1000,

              inc:
                10,

              azi:
                90,

              dateTime:
                "2026-07-30T15:30:10",
            },

            {
              md:
                1008,

              inc:
                10.8,

              azi:
                90.7,

              dateTime:
                "2026-07-30T15:31:10",
            },
          ],

          verticalSectionDirection:
            90,

          trajectoryDisplayMode:
            "both",
        });
      },
    );

    /*
     * Comprueba que la respuesta de la API pueda
     * convertirse nuevamente en un proyecto.
     *
     * Checks that an API response can be converted
     * back into a Viewer project.
     */
    it(
      "creates a Viewer project from an API Workspace / crea un proyecto del Viewer desde un Workspace de la API",
      () => {
        const workspace = {
          id:
            "6a716cc82d69c4f7546134d2",

          name:
            "Talara ER-102",

          viewerState:
            createValidViewerState(),
        };

        const result =
          createViewerProjectFromWorkspace(
            workspace,
          );

        expect(
          result.workspaceId,
        ).toBe(
          workspace.id,
        );

        expect(
          result.workspaceName,
        ).toBe(
          "Talara ER-102",
        );

        expect(
          result.unitSystem,
        ).toBe(
          "feet",
        );

        expect(
          result.verticalSectionDirection,
        ).toBe(
          90,
        );

        expect(
          result.trajectoryDisplayMode,
        ).toBe(
          "both",
        );

        /*
         * También debe eliminar resultados calculados
         * recibidos accidentalmente.
         *
         * It must also remove calculated results
         * accidentally received.
         */
        expect(
          result.actualSurveys[0],
        ).toEqual({
          md:
            1000,

          inc:
            10,

          azi:
            90,

          dateTime:
            "2026-07-30T15:30:10",
        });
      },
    );

    /*
     * Las trayectorias devueltas deben ser copias
     * independientes del objeto original.
     *
     * Returned trajectories must be independent
     * copies of the original object.
     */
    it(
      "creates independent survey copies when loading / crea copias independientes de los surveys al cargar",
      () => {
        const workspace = {
          id:
            "6a716cc82d69c4f7546134d2",

          name:
            "Talara ER-102",

          viewerState:
            createValidViewerState(),
        };

        const result =
          createViewerProjectFromWorkspace(
            workspace,
          );

        result.plannedSurveys[0].md =
          2000;

        expect(
          workspace
            .viewerState
            .plannedSurveys[0]
            .md,
        ).toBe(
          1000,
        );

        expect(
          result.plannedSurveys,
        ).not.toBe(
          workspace
            .viewerState
            .plannedSurveys,
        );
      },
    );

    /*
     * Rechaza respuestas que no contienen
     * un Workspace técnico válido.
     *
     * Rejects responses that do not contain
     * a valid technical Workspace.
     */
    it(
      "rejects an invalid API Workspace / rechaza un Workspace inválido de la API",
      () => {
        const invalidWorkspaces = [
          undefined,
          null,
          {},
          {
            id:
              "6a716cc82d69c4f7546134d2",

            name:
              "Talara ER-102",
          },
        ];

        for (
          const workspace
          of invalidWorkspaces
        ) {
          expect(
            () =>
              createViewerProjectFromWorkspace(
                workspace,
              ),
          ).toThrow(
            "A valid API Workspace is required.",
          );
        }
      },
    );
  },
);