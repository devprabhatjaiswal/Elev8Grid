
import { useState } from 'react';

import { useAuth } from '../auth/AuthContext';
import { useWorkspace } from './WorkspaceContext';
import { errorMessage } from './api';

export default function AcceptInvitation({
  token,
  onFinish,
}: {
  token: string;
  onFinish: () => void;
}) {
  const { user } = useAuth();
  const { acceptInvitation } = useWorkspace();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function accept() {
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      await acceptInvitation(token);
      onFinish();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ws-invite-screen">
      <section className="ws-invite-card">
        <div className="ws-invite-logo">E</div>

        <p className="ws-eyebrow">ELEV8GRID</p>

        <h1>You're invited!</h1>

        <p className="ws-muted">
          Join a workspace and start collaborating
          with your team.
        </p>

        <div className="ws-invite-account">
          <small>Accepting invitation as</small>
          <strong>{user?.name}</strong>
          <span>{user?.email}</span>
        </div>

        {error && (
          <div className="ws-error" role="alert">
            {error}
          </div>
        )}

        <button
          className="ws-primary"
          disabled={busy}
          onClick={() => void accept()}
        >
          {busy ? 'Joining...' : 'Accept invitation'}
        </button>

        <button
          className="ws-secondary"
          disabled={busy}
          onClick={onFinish}
        >
          Continue without joining
        </button>
      </section>
    </div>
  );
}
