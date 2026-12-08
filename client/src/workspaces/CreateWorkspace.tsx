
import {
  useState,
  type FormEvent,
} from 'react';

import { useWorkspace } from './WorkspaceContext';
import { errorMessage } from './api';

export default function CreateWorkspace({
  onClose,
}: {
  onClose: () => void;
}) {
  const { createWorkspace } = useWorkspace();

  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (busy) return;

    if (name.trim().length < 2) {
      setError('Enter at least two characters.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      await createWorkspace(name.trim());
      onClose();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ws-modal-overlay">
      <section
        className="ws-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-workspace-title"
      >
        <div className="ws-modal-header">
          <h2 id="create-workspace-title">
            Create workspace
          </h2>

          <button
            type="button"
            className="ws-close"
            aria-label="Close"
            disabled={busy}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <p className="ws-muted">
          Create a shared space for your team,
          projects and tasks.
        </p>

        <form
          className="ws-form"
          onSubmit={handleSubmit}
        >
          {error && (
            <div className="ws-error" role="alert">
              {error}
            </div>
          )}

          <label htmlFor="workspace-name">
            Workspace name
          </label>

          <input
            id="workspace-name"
            autoFocus
            value={name}
            maxLength={100}
            required
            disabled={busy}
            placeholder="e.g. Development Team"
            onChange={event =>
              setName(event.target.value)
            }
          />

          <p className="ws-muted">
            You will become the workspace Owner.
          </p>

          <div className="ws-modal-actions">
            <button
              type="button"
              className="ws-secondary"
              disabled={busy}
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="ws-primary"
              disabled={busy}
            >
              {busy
                ? 'Creating...'
                : 'Create workspace'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
