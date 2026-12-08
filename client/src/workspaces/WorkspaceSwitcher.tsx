
import { useWorkspace } from './WorkspaceContext';

export default function WorkspaceSwitcher({
  onCreate,
}: {
  onCreate: () => void;
}) {
  const {
    workspaces,
    activeWorkspace,
    selectWorkspace,
    loading,
  } = useWorkspace();

  return (
    <section className="ws-switcher">
      <label htmlFor="workspace-select">
        WORKSPACE
      </label>

      <select
        id="workspace-select"
        value={activeWorkspace?.id || ''}
        disabled={loading || workspaces.length === 0}
        onChange={event =>
          selectWorkspace(event.target.value)
        }
      >
        {workspaces.length === 0 && (
          <option value="">
            {loading
              ? 'Loading...'
              : 'No workspace'}
          </option>
        )}

        {workspaces.map(workspace => (
          <option
            key={workspace.id}
            value={workspace.id}
          >
            {workspace.name}
          </option>
        ))}
      </select>

      {activeWorkspace && (
        <span className="ws-sidebar-role">
          {activeWorkspace.role}
        </span>
      )}

      <button
        type="button"
        className="ws-sidebar-button"
        onClick={onCreate}
      >
        + Create workspace
      </button>
    </section>
  );
}
