
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

import { useAuth } from '../auth/AuthContext';
import { useWorkspace } from './WorkspaceContext';
import InviteDialog from './InviteDialog';

import {
  workspaceApi,
  canManageWorkspace,
  canManageMember,
  availableRoles,
  errorMessage,
  type Member,
  type Invitation,
  type InviteRole,
  type Workspace,
} from './api';

export default function WorkspaceMembers({
  workspace,
}: {
  workspace: Workspace;
}) {
  const { user } = useAuth();
  const { refresh } = useWorkspace();

  const [members, setMembers] =
    useState<Member[]>([]);

  const [invitations, setInvitations] =
    useState<Invitation[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [showInvite, setShowInvite] =
    useState(false);

  const requestId = useRef(0);

  const canManage =
    canManageWorkspace(workspace.role);

  const roles = availableRoles(workspace.role);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setError('');

    try {
      const memberResult =
        await workspaceApi.members(workspace.id);

      const invitationResult = canManage
        ? await workspaceApi.invitations(workspace.id)
        : { invitations: [] };

      if (currentRequest !== requestId.current) {
        return;
      }

      setMembers(memberResult.members);
      setInvitations(invitationResult.invitations);

    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(errorMessage(err));
      }

    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [workspace.id, canManage]);

  useEffect(() => {
    void load();

    return () => {
      requestId.current++;
    };
  }, [load]);

  async function perform(
    action: () => Promise<unknown>,
    message: string
  ) {
    if (busy) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await action();

      setNotice(message);

      await load();
      await refresh();

    } catch (err) {
      setError(errorMessage(err));

    } finally {
      setBusy(false);
    }
  }

  function updateRole(
    member: Member,
    role: InviteRole
  ) {
    if (
      !window.confirm(
        `Change ${member.user.name}'s role to ${role}?`
      )
    ) {
      return;
    }

    void perform(
      () => workspaceApi.updateRole(
        workspace.id,
        member.userId,
        role
      ),
      'Member role updated.'
    );
  }

  function removeMember(member: Member) {
    if (
      !window.confirm(
        `Remove ${member.user.name} from this workspace?`
      )
    ) {
      return;
    }

    void perform(
      () => workspaceApi.removeMember(
        workspace.id,
        member.userId
      ),
      'Member removed successfully.'
    );
  }

  function revokeInvitation(invitation: Invitation) {
    if (!window.confirm('Revoke this invitation?')) {
      return;
    }

    void perform(
      () => workspaceApi.revoke(
        workspace.id,
        invitation.id
      ),
      'Invitation revoked.'
    );
  }

  return (
    <section className="ws-page">
      <div className="ws-page-heading">
        <div>
          <h1>Team members</h1>

          <p className="ws-muted">
            Manage your team and workspace permissions.
          </p>
        </div>

        <div className="ws-actions">
          <button
            className="ws-secondary"
            disabled={loading || busy}
            onClick={() => void load()}
          >
            Refresh
          </button>

          {canManage && (
            <button
              className="ws-primary"
              disabled={busy}
              onClick={() => setShowInvite(true)}
            >
              + Invite member
            </button>
          )}
        </div>
      </div>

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

      <div className="ws-panel">
        <div className="ws-panel-heading">
          <h2>Workspace members</h2>

          <span className="ws-count">
            {members.length}
          </span>
        </div>

        {loading ? (
          <p className="ws-panel-message">
            Loading team members...
          </p>
        ) : (
          <div className="ws-table-scroll">
            <table className="ws-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {members.map(member => {
                  const editable =
                    member.userId !== user?.id &&
                    canManageMember(
                      workspace.role,
                      member.role
                    );

                  return (
                    <tr key={member.userId}>
                      <td>
                        <div className="ws-person">
                          <span className="ws-avatar">
                            {member.user.name
                              .charAt(0)
                              .toUpperCase()}
                          </span>

                          <div>
                            <strong>
                              {member.user.name}

                              {member.userId === user?.id &&
                                ' (You)'}
                            </strong>

                            <small>
                              {member.user.email}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={
                            `ws-role ws-role-${member.role.toLowerCase()}`
                          }
                        >
                          {member.role}
                        </span>
                      </td>

                      <td>
                        {editable ? (
                          <div className="ws-row-actions">
                            <select
                              aria-label={
                                `Role for ${member.user.name}`
                              }
                              value={member.role}
                              disabled={busy}
                              onChange={event =>
                                updateRole(
                                  member,
                                  event.target.value as InviteRole
                                )
                              }
                            >
                              {roles.map(role => (
                                <option
                                  key={role}
                                  value={role}
                                >
                                  {role}
                                </option>
                              ))}
                            </select>

                            <button
                              className="ws-danger"
                              disabled={busy}
                              onClick={() =>
                                removeMember(member)
                              }
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <span className="ws-muted">
                            {member.role === 'OWNER'
                              ? 'Protected'
                              : '—'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {members.length === 0 && (
              <p className="ws-panel-message">
                No members available.
              </p>
            )}
          </div>
        )}
      </div>

      {canManage && (
        <div className="ws-panel">
          <div className="ws-panel-heading">
            <h2>Workspace invitations</h2>

            <span className="ws-count">
              {invitations.length}
            </span>
          </div>

          {loading ? (
            <p className="ws-panel-message">
              Loading invitations...
            </p>
          ) : invitations.length === 0 ? (
            <p className="ws-panel-message">
              No invitations yet.
              Create an invitation to grow your team.
            </p>
          ) : (
            <div className="ws-table-scroll">
              <table className="ws-table">
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Role</th>
                    <th>Expires</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {invitations.map(invitation => (
                    <tr key={invitation.id}>
                      <td>
                        {invitation.email ||
                          'Open invitation'}
                      </td>

                      <td>{invitation.role}</td>

                      <td>
                        {new Date(
                          invitation.expiresAt
                        ).toLocaleDateString()}
                      </td>

                      <td>
                        <span className="ws-status">
                          {invitation.status}
                        </span>
                      </td>

                      <td>
                        {invitation.status !== 'ACCEPTED' &&
                          roles.includes(invitation.role) && (
                            <button
                              className="ws-danger"
                              disabled={busy}
                              onClick={() =>
                                revokeInvitation(invitation)
                              }
                            >
                              Revoke
                            </button>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showInvite && canManage && (
        <InviteDialog
          workspace={workspace}
          onClose={() => setShowInvite(false)}
          onCreated={() => void load()}
        />
      )}
    </section>
  );
}
