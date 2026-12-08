
import {
  useState,
  type FormEvent,
} from 'react';

import { useWorkspace } from './WorkspaceContext';

import {
  canManageWorkspace,
  errorMessage,
  type Workspace,
} from './api';

export default function WorkspaceSettings({
  workspace,
}: {
  workspace: Workspace;
}) {
  const { renameWorkspace } = useWorkspace();

  const [name, setName] = useState(workspace.name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const editable =
    canManageWorkspace(workspace.role);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!editable || busy) return;

    if (name.trim().length < 2) {
      setError('Enter at least two characters.');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await renameWorkspace(
        workspace.id,
        name.trim()
      );

      setNotice('Workspace settings saved.');

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ws-page">
      <div className="ws-page-heading">
        <div>
          <h1>Workspace settings</h1>

          <p className="ws-muted">
            View and manage workspace information.
          </p>
        </div>
      </div>

      <div className="ws-panel ws-settings-panel">
        <h2>General information</h2>

        <form
          className="ws-form"
          onSubmit={handleSubmit}
        >
          {error && (
            <div className="ws-error" role="alert">
              {error}
            </div>
          )}

          {notice && (
            <div className="ws-success" role="status">
              {notice}
            </div>
          )}

          <label htmlFor="settings-name">
            Workspace name
          </label>

          <input
            id="settings-name"
            value={name}
            maxLength={100}
            required
            disabled={!editable || busy}
            onChange={event =>
              setName(event.target.value)
            }
          />

          <label>Your role</label>

          <div>
            <span
              className={
                `ws-role ws-role-${workspace.role.toLowerCase()}`
              }
            >
              {workspace.role}
            </span>
          </div>

          <label>Created on</label>

          <p className="ws-muted">
            {new Date(
              workspace.createdAt
            ).toLocaleDateString()}
          </p>

          {editable ? (
            <button
              type="submit"
              className="ws-primary"
              disabled={
                busy ||
                name.trim() === workspace.name
              }
            >
              {busy ? 'Saving...' : 'Save changes'}
            </button>
          ) : (
            <p className="ws-muted">
              Your role does not allow changes
              to workspace settings.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
