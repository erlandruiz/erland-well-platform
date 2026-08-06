import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  createWorkspace as createWorkspaceRequest,
  getWorkspaceById as getWorkspaceByIdRequest,
  listWorkspaces as listWorkspacesRequest,
  updateWorkspace as updateWorkspaceRequest,
} from "../api/workspaceApi.js";

import {
  isPersistedWorkspaceId,
} from "../workspace/workspaceIdentity.js";

/*
 * Tipos de operación que pueden producir
 * un error de persistencia.
 *
 * Operation types that may produce
 * a persistence error.
 */
export const WORKSPACE_ERROR_OPERATION = {
  LIST:
    "list",

  LOAD:
    "load",

  SAVE:
    "save",
};

/*
 * Estado inicial de persistencia
 * de Workspaces.
 *
 * Initial Workspace persistence
 * state.
 */
const INITIAL_WORKSPACE_PERSISTENCE_STATE = {
  workspaces:
    [],

  selectedWorkspaceId:
    "",

  isListing:
    false,

  isLoading:
    false,

  isSaving:
    false,

  error:
    null,

  errorOperation:
    null,
};

/*
 * Extrae y valida la lista de Workspaces
 * recibida desde la API.
 *
 * Extracts and validates the Workspace list
 * received from the API.
 */
function getWorkspaceList(
  response,
) {
  const workspaces =
    response?.data?.workspaces;

  if (
    !Array.isArray(
      workspaces,
    )
  ) {
    throw new Error(
      "Erland Well API returned an invalid Workspace list.",
    );
  }

  return workspaces;
}

/*
 * Extrae y valida un Workspace
 * recibido desde la API.
 *
 * Extracts and validates a Workspace
 * received from the API.
 */
function getWorkspace(
  response,
) {
  const workspace =
    response?.data?.workspace;

  if (
    !workspace ||
    typeof workspace !==
      "object" ||
    typeof workspace.id !==
      "string" ||
    workspace.id.length ===
      0
  ) {
    throw new Error(
      "Erland Well API returned an invalid Workspace.",
    );
  }

  return workspace;
}

/*
 * Inserta o reemplaza un Workspace
 * dentro del listado actual.
 *
 * Inserts or replaces a Workspace
 * inside the current list.
 *
 * El Workspace más recientemente guardado
 * se coloca en la primera posición.
 *
 * The most recently saved Workspace
 * is placed in the first position.
 */
function upsertWorkspace(
  workspaces,
  workspace,
) {
  return [
    workspace,

    ...workspaces.filter(
      (
        currentWorkspace,
      ) =>
        currentWorkspace.id !==
        workspace.id,
    ),
  ];
}

/*
 * Controla el listado, carga y guardado
 * remoto de Workspaces.
 *
 * Controls remote Workspace listing,
 * loading, and saving.
 */
export function useWorkspacePersistence({
  accessToken,
  isAuthenticated,
}) {
  const [
    workspacePersistence,
    setWorkspacePersistence,
  ] = useState(
    INITIAL_WORKSPACE_PERSISTENCE_STATE,
  );

  /*
   * Cada tipo de operación mantiene su propio
   * AbortController.
   *
   * Each operation type keeps its own
   * AbortController.
   */
  const listAbortControllerRef =
    useRef(null);

  const loadAbortControllerRef =
    useRef(null);

  const saveAbortControllerRef =
    useRef(null);

  /*
   * Cancela todas las solicitudes activas
   * de Workspaces.
   *
   * Cancels all active Workspace
   * requests.
   */
  const abortAllRequests =
    useCallback(() => {
      listAbortControllerRef.current
        ?.abort();

      loadAbortControllerRef.current
        ?.abort();

      saveAbortControllerRef.current
        ?.abort();

      listAbortControllerRef.current =
        null;

      loadAbortControllerRef.current =
        null;

      saveAbortControllerRef.current =
        null;
    }, []);

  /*
   * Limpia el error actual.
   *
   * Clears the current error.
   */
  const clearWorkspaceError =
    useCallback(() => {
      setWorkspacePersistence(
        (
          currentState,
        ) => ({
          ...currentState,

          error:
            null,

          errorOperation:
            null,
        }),
      );
    }, []);

  /*
   * Cambia el Workspace seleccionado
   * en el listado.
   *
   * Changes the Workspace selected
   * in the list.
   */
  const selectWorkspace =
    useCallback(
      (
        workspaceId,
      ) => {
        setWorkspacePersistence(
          (
            currentState,
          ) => ({
            ...currentState,

            selectedWorkspaceId:
              typeof workspaceId ===
                "string"
                ? workspaceId
                : "",

            error:
              null,

            errorOperation:
              null,
          }),
        );
      },
      [],
    );

  /*
   * Obtiene los Workspaces activos
   * de la empresa autenticada.
   *
   * Gets the active Workspaces
   * of the authenticated company.
   */
  const refreshWorkspaces =
    useCallback(async () => {
      if (
        !isAuthenticated ||
        !accessToken
      ) {
        return [];
      }

      listAbortControllerRef.current
        ?.abort();

      const abortController =
        new AbortController();

      listAbortControllerRef.current =
        abortController;

      setWorkspacePersistence(
        (
          currentState,
        ) => ({
          ...currentState,

          isListing:
            true,

          error:
            null,

          errorOperation:
            null,
        }),
      );

      try {
        const response =
          await listWorkspacesRequest({
            accessToken,

            signal:
              abortController.signal,
          });

        const workspaces =
          getWorkspaceList(
            response,
          );

        /*
         * Evita que una consulta anterior
         * sobrescriba una respuesta reciente.
         *
         * Prevents an older request from
         * overwriting a recent response.
         */
        if (
          listAbortControllerRef.current !==
          abortController
        ) {
          return [];
        }

        setWorkspacePersistence(
          (
            currentState,
          ) => ({
            ...currentState,

            workspaces,

            /*
             * Conserva la selección solamente
             * si continúa en el listado.
             *
             * Keeps the selection only when
             * it remains in the list.
             */
            selectedWorkspaceId:
              workspaces.some(
                (
                  workspace,
                ) =>
                  workspace.id ===
                  currentState
                    .selectedWorkspaceId,
              )
                ? currentState
                    .selectedWorkspaceId
                : "",

            isListing:
              false,

            error:
              null,

            errorOperation:
              null,
          }),
        );

        return workspaces;
      } catch (error) {
        if (
          error?.name ===
          "AbortError"
        ) {
          return [];
        }

        if (
          listAbortControllerRef.current !==
          abortController
        ) {
          return [];
        }

        setWorkspacePersistence(
          (
            currentState,
          ) => ({
            ...currentState,

            isListing:
              false,

            error,

            errorOperation:
              WORKSPACE_ERROR_OPERATION.LIST,
          }),
        );

        return [];
      }
    }, [
      accessToken,
      isAuthenticated,
    ]);

  /*
   * Carga un Workspace específico
   * desde Erland Well API.
   *
   * Loads a specific Workspace
   * from Erland Well API.
   */
  const loadWorkspace =
    useCallback(
      async ({
        workspaceId,
      }) => {
        if (
          typeof workspaceId !==
            "string" ||
          workspaceId.length ===
            0
        ) {
          const error =
            new Error(
              "A Workspace identifier is required.",
            );

          setWorkspacePersistence(
            (
              currentState,
            ) => ({
              ...currentState,

              error,

              errorOperation:
                WORKSPACE_ERROR_OPERATION.LOAD,
            }),
          );

          throw error;
        }

        loadAbortControllerRef.current
          ?.abort();

        const abortController =
          new AbortController();

        loadAbortControllerRef.current =
          abortController;

        setWorkspacePersistence(
          (
            currentState,
          ) => ({
            ...currentState,

            isLoading:
              true,

            error:
              null,

            errorOperation:
              null,
          }),
        );

        try {
          const response =
            await getWorkspaceByIdRequest({
              workspaceId,

              accessToken,

              signal:
                abortController.signal,
            });

          const workspace =
            getWorkspace(
              response,
            );

          if (
            loadAbortControllerRef.current !==
            abortController
          ) {
            return null;
          }

          setWorkspacePersistence(
            (
              currentState,
            ) => ({
              ...currentState,

              selectedWorkspaceId:
                workspace.id,

              isLoading:
                false,

              error:
                null,

              errorOperation:
                null,
            }),
          );

          return workspace;
        } catch (error) {
          if (
            error?.name ===
            "AbortError"
          ) {
            return null;
          }

          if (
            loadAbortControllerRef.current !==
            abortController
          ) {
            return null;
          }

          setWorkspacePersistence(
            (
              currentState,
            ) => ({
              ...currentState,

              isLoading:
                false,

              error,

              errorOperation:
                WORKSPACE_ERROR_OPERATION.LOAD,
            }),
          );

          throw error;
        }
      },
      [
        accessToken,
      ],
    );

  /*
   * Crea o actualiza un Workspace según
   * el formato de su identificador.
   *
   * Creates or updates a Workspace according
   * to its identifier format.
   *
   * ID temporal:
   * Temporary ID:
   *
   * POST /api/workspaces
   *
   * ID persistido:
   * Persisted ID:
   *
   * PATCH /api/workspaces/:workspaceId
   */
  const saveWorkspace =
    useCallback(
      async ({
        workspaceId,
        name,
        viewerState,
      }) => {
        saveAbortControllerRef.current
          ?.abort();

        const abortController =
          new AbortController();

        saveAbortControllerRef.current =
          abortController;

        setWorkspacePersistence(
          (
            currentState,
          ) => ({
            ...currentState,

            isSaving:
              true,

            error:
              null,

            errorOperation:
              null,
          }),
        );

        try {
          const response =
            isPersistedWorkspaceId(
              workspaceId,
            )
              ? await updateWorkspaceRequest({
                  workspaceId,

                  updates: {
                    name,
                    viewerState,
                  },

                  accessToken,

                  signal:
                    abortController.signal,
                })
              : await createWorkspaceRequest({
                  name,
                  viewerState,

                  accessToken,

                  signal:
                    abortController.signal,
                });

          const workspace =
            getWorkspace(
              response,
            );

          if (
            saveAbortControllerRef.current !==
            abortController
          ) {
            return null;
          }

          setWorkspacePersistence(
            (
              currentState,
            ) => ({
              ...currentState,

              workspaces:
                upsertWorkspace(
                  currentState.workspaces,
                  workspace,
                ),

              selectedWorkspaceId:
                workspace.id,

              isSaving:
                false,

              error:
                null,

              errorOperation:
                null,
            }),
          );

          return workspace;
        } catch (error) {
          if (
            error?.name ===
            "AbortError"
          ) {
            return null;
          }

          if (
            saveAbortControllerRef.current !==
            abortController
          ) {
            return null;
          }

          setWorkspacePersistence(
            (
              currentState,
            ) => ({
              ...currentState,

              isSaving:
                false,

              error,

              errorOperation:
                WORKSPACE_ERROR_OPERATION.SAVE,
            }),
          );

          throw error;
        }
      },
      [
        accessToken,
      ],
    );

  /*
   * Lista los Workspaces al iniciar
   * o restaurar una sesión.
   *
   * Lists Workspaces when a session
   * starts or is restored.
   */
  useEffect(() => {
    const timeoutId =
      window.setTimeout(() => {
        if (
          isAuthenticated &&
          accessToken
        ) {
          refreshWorkspaces();

          return;
        }

        /*
         * Al cerrar sesión se cancelan
         * solicitudes y se elimina el estado remoto.
         *
         * Signing out cancels requests
         * and removes remote state.
         */
        abortAllRequests();

        setWorkspacePersistence({
          ...INITIAL_WORKSPACE_PERSISTENCE_STATE,
        });
      }, 0);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [
    abortAllRequests,
    accessToken,
    isAuthenticated,
    refreshWorkspaces,
  ]);

  /*
   * Cancela cualquier solicitud pendiente
   * cuando el Viewer se desmonta.
   *
   * Cancels any pending request
   * when the Viewer unmounts.
   */
  useEffect(
    () => () => {
      abortAllRequests();
    },
    [
      abortAllRequests,
    ],
  );

  return {
    workspaces:
      workspacePersistence.workspaces,

    selectedWorkspaceId:
      workspacePersistence
        .selectedWorkspaceId,

    isListing:
      workspacePersistence.isListing,

    isLoading:
      workspacePersistence.isLoading,

    isSaving:
      workspacePersistence.isSaving,

    error:
      workspacePersistence.error,

    errorOperation:
      workspacePersistence
        .errorOperation,

    selectWorkspace,
    refreshWorkspaces,
    loadWorkspace,
    saveWorkspace,
    clearWorkspaceError,
  };
}