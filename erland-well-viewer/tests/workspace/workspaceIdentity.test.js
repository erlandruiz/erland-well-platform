import {
  describe,
  expect,
  it,
} from "vitest";

import {
  createWorkspaceId,
  getWorkspaceStorageKey,
  isPersistedWorkspaceId,
  isTemporaryWorkspaceId,
  isValidWorkspaceId,
} from "../../src/workspace/workspaceIdentity.js";

/*
 * Pruebas de identidad utilizadas para distinguir
 * Workspaces temporales y persistidos.
 *
 * Identity tests used to distinguish
 * temporary and persisted Workspaces.
 */
describe(
  "Workspace identity / Identidad de Workspace",
  () => {
    /*
     * Comprueba el formato utilizado antes
     * de persistir un Workspace.
     *
     * Checks the format used before
     * persisting a Workspace.
     */
    it(
      "recognizes temporary Workspace identifiers / reconoce identificadores temporales de Workspace",
      () => {
        expect(
          isTemporaryWorkspaceId(
            "ws-a12b34c5",
          ),
        ).toBe(
          true,
        );

        expect(
          isTemporaryWorkspaceId(
            "6a716cc82d69c4f7546134d2",
          ),
        ).toBe(
          false,
        );
      },
    );

    /*
     * Comprueba el formato ObjectId utilizado
     * por MongoDB.
     *
     * Checks the ObjectId format used
     * by MongoDB.
     */
    it(
      "recognizes persisted MongoDB Workspace identifiers / reconoce identificadores persistidos de MongoDB",
      () => {
        expect(
          isPersistedWorkspaceId(
            "6a716cc82d69c4f7546134d2",
          ),
        ).toBe(
          true,
        );

        expect(
          isPersistedWorkspaceId(
            "6A716CC82D69C4F7546134D2",
          ),
        ).toBe(
          true,
        );

        expect(
          isPersistedWorkspaceId(
            "ws-a12b34c5",
          ),
        ).toBe(
          false,
        );
      },
    );

    /*
     * El identificador general debe aceptar
     * ambos formatos compatibles.
     *
     * The general identifier must accept
     * both supported formats.
     */
    it(
      "accepts temporary and persisted Workspace identifiers / acepta identificadores temporales y persistidos de Workspace",
      () => {
        expect(
          isValidWorkspaceId(
            "ws-a12b34c5",
          ),
        ).toBe(
          true,
        );

        expect(
          isValidWorkspaceId(
            "6a716cc82d69c4f7546134d2",
          ),
        ).toBe(
          true,
        );
      },
    );

    /*
     * Rechaza identificadores vacíos,
     * incompletos o de tipos incorrectos.
     *
     * Rejects empty, incomplete,
     * or incorrectly typed identifiers.
     */
    it(
      "rejects invalid Workspace identifiers / rechaza identificadores inválidos de Workspace",
      () => {
        const invalidWorkspaceIds = [
          undefined,
          null,
          "",
          "workspace",
          "ws-short",
          "6a716cc82d69c4f7546134d",
          "6a716cc82d69c4f7546134dz",
          123,
          {},
        ];

        for (
          const workspaceId
          of invalidWorkspaceIds
        ) {
          expect(
            isValidWorkspaceId(
              workspaceId,
            ),
          ).toBe(
            false,
          );
        }
      },
    );

    /*
     * Comprueba que los nuevos identificadores
     * locales utilicen el prefijo temporal.
     *
     * Checks that newly generated local identifiers
     * use the temporary prefix.
     */
    it(
      "creates a valid temporary Workspace identifier / crea un identificador temporal válido de Workspace",
      () => {
        const workspaceId =
          createWorkspaceId();

        expect(
          workspaceId.startsWith(
            "ws-",
          ),
        ).toBe(
          true,
        );

        expect(
          isTemporaryWorkspaceId(
            workspaceId,
          ),
        ).toBe(
          true,
        );
      },
    );

    /*
     * Comprueba que localStorage pueda mantener
     * claves independientes para ambos formatos.
     *
     * Checks that localStorage can keep independent
     * keys for both identifier formats.
     */
    it(
      "builds storage keys for temporary and persisted Workspaces / construye claves de almacenamiento para Workspaces temporales y persistidos",
      () => {
        expect(
          getWorkspaceStorageKey(
            "ws-a12b34c5",
          ),
        ).toBe(
          "erland-well-viewer-workspace:ws-a12b34c5",
        );

        expect(
          getWorkspaceStorageKey(
            "6a716cc82d69c4f7546134d2",
          ),
        ).toBe(
          "erland-well-viewer-workspace:6a716cc82d69c4f7546134d2",
        );
      },
    );
  },
);