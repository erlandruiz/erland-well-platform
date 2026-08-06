import "./WorkspaceControls.css"
/*
 * Controles utilizados para cargar, crear
 * y actualizar Workspaces persistidos.
 *
 * Controls used to load, create,
 * and update persisted Workspaces.
 */
function WorkspaceControls({
  translations,

  workspaceName,
  onChangeWorkspaceName,

  workspaces =
    [],

  selectedWorkspaceId =
    "",

  onSelectWorkspace,
  onLoadWorkspace,
  onSaveWorkspace,

  isPersistedWorkspace =
    false,

  isListing =
    false,

  isLoading =
    false,

  isSaving =
    false,

  canLoad =
    false,

  canSave =
    false,

  isReadOnly =
    false,

  message =
    null,

  messageType =
    "info",
}) {
  /*
   * Evita ejecutar más de una operación
   * de Workspace simultáneamente.
   *
   * Prevents running more than one
   * Workspace operation simultaneously.
   */
  const isBusy =
    isListing ||
    isLoading ||
    isSaving;

  /*
   * Un Workspace temporal utiliza POST.
   * Un Workspace persistido utiliza PATCH.
   *
   * A temporary Workspace uses POST.
   * A persisted Workspace uses PATCH.
   */
  const saveButtonText =
    isSaving
      ? isPersistedWorkspace
        ? translations.saving
        : translations.creating
      : isPersistedWorkspace
        ? translations.save
        : translations.create;

  const loadButtonText =
    isLoading
      ? translations.loading
      : translations.load;

  return (
    <section
      className="workspace-controls"
      aria-labelledby="workspace-controls-title"
    >
      <div className="workspace-controls__heading">
        <div>
          <h2
            id="workspace-controls-title"
            className="workspace-controls__title"
          >
            {translations.title}
          </h2>

          <span
            className={
              isPersistedWorkspace
                ? "workspace-controls__status workspace-controls__status--persisted"
                : "workspace-controls__status workspace-controls__status--local"
            }
          >
            {isPersistedWorkspace
              ? translations.persisted
              : translations.localDraft}
          </span>
        </div>
      </div>

      <label className="workspace-controls__field workspace-controls__field--list">
        <span>
          {translations.savedWorkspaces}
        </span>

        <select
          value={selectedWorkspaceId}
          disabled={
            isBusy ||
            workspaces.length === 0
          }
          onChange={(event) =>
            onSelectWorkspace(
              event.target.value,
            )
          }
        >
          <option value="">
            {isListing
              ? translations.loading
              : workspaces.length === 0
                ? translations.noWorkspaces
                : translations.selectWorkspace}
          </option>

          {workspaces.map(
            (
              workspace,
            ) => (
              <option
                key={workspace.id}
                value={workspace.id}
              >
                {workspace.name}
              </option>
            ),
          )}
        </select>
      </label>

      <button
        type="button"
        className="workspace-controls__button workspace-controls__button--load"
        disabled={
          isBusy ||
          !canLoad ||
          !selectedWorkspaceId
        }
        onClick={onLoadWorkspace}
      >
        {loadButtonText}
      </button>

      <label className="workspace-controls__field workspace-controls__field--name">
        <span>
          {translations.name}
        </span>

        <input
          type="text"
          value={workspaceName}
          maxLength={160}
          disabled={
            isBusy ||
            isReadOnly
          }
          placeholder={
            translations.namePlaceholder
          }
          onChange={(event) =>
            onChangeWorkspaceName(
              event.target.value,
            )
          }
        />
      </label>

      <button
        type="button"
        className="workspace-controls__button workspace-controls__button--save"
        disabled={
          isBusy ||
          !canSave ||
          isReadOnly
        }
        onClick={onSaveWorkspace}
      >
        {saveButtonText}
      </button>

      {isReadOnly && (
        <p className="workspace-controls__notice workspace-controls__notice--warning">
          {translations.readOnly}
        </p>
      )}

      {message && (
        <p
          className={`workspace-controls__notice workspace-controls__notice--${messageType}`}
          role={
            messageType ===
            "error"
              ? "alert"
              : "status"
          }
        >
          {message}
        </p>
      )}
    </section>
  );
}

export default WorkspaceControls;