
import {
  useState,
  type FormEvent,
} from 'react';

import {
  workspaceApi,
  availableRoles,
  errorMessage,
  type Workspace,
  type InviteRole,
} from './api';

export default function InviteDialog({
  workspace,
  onClose,
  onCreated,
}: {
  workspace: Workspace;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [email, setEmail] = useState('');

  const [role, setRole] =
    useState<InviteRole>('MEMBER');

  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const roles = availableRoles(workspace.role);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (busy || !roles.includes(role)) return;

    setBusy(true);
    setError('');

    try {
      const result = await workspaceApi.invite(
        workspace.id,
        role,
        email.trim() || undefined
      );

      setLink(result.inviteUrl);
      onCreated();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setError('');

    } catch {
      setError(
        'Unable to copy automatically. Select and copy the link manually.'
      );
    }
  }

  return (
    <div className="ws-modal-overlay">
      <section
        className="ws-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-title"
      >
        <div className="ws-modal-header">
          <h2 id="invite-title">Invite member</h2>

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
          Invite someone to {workspace.name}.
        </p>

        {error && (
          <div className="ws-error" role="alert">
            {error}
          </div>
        )}

        {link ? (
          <div className="ws-form">
            <div className="ws-success">
              Invitation created successfully.
            </div>

            <label htmlFor="invitation-link">
              Invitation link
            </label>

            <input
              id="invitation-link"
              readOnly
              value={link}
              onFocus={event =>
                event.target.select()
              }
            />

            <p className="ws-muted">
              This link expires in seven days and
              can only be used once. Copy it now.
            </p>

            <button
              type="button"
              className="ws-primary"
              onClick={copyLink}
            >
              {copied ? 'Link copied!' : 'Copy link'}
            </button>

            <button
              type="button"
              className="ws-secondary"
              onClick={onClose}
            >
              Done
            </button>
          </div>
        ) : (
          <form
            className="ws-form"
            onSubmit={handleSubmit}
          >
            <label htmlFor="invite-email">
              Email address (optional)
            </label>

            <input
              id="invite-email"
              type="email"
              autoFocus
              value={email}
              disabled={busy}
              placeholder="name@example.com"
              onChange={event =>
                setEmail(event.target.value)
              }
            />

            <p className="ws-muted">
              Leave blank to create an open invitation.
              Anyone with an open link can use it once.
            </p>

            <label htmlFor="invite-role">
              Workspace role
            </label>

            <select
              id="invite-role"
              value={role}
              disabled={busy}
              onChange={event =>
                setRole(event.target.value as InviteRole)
              }
            >
              {roles.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <div className="ws-role-description">
              {role === 'ADMIN' &&
                'Manage boards, tasks and regular members.'}

              {role === 'MEMBER' &&
                'Collaborate on workspace tasks.'}

              {role === 'VIEWER' &&
                'View workspace content without editing.'}
            </div>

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
                disabled={busy || roles.length === 0}
              >
                {busy
                  ? 'Generating...'
                  : 'Generate invitation'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
