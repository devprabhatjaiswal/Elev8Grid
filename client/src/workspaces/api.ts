
export type Role =
  | 'OWNER'
  | 'ADMIN'
  | 'MEMBER'
  | 'VIEWER';

export type InviteRole = Exclude<Role, 'OWNER'>;

export interface Workspace {
  id: string;
  name: string;
  createdAt: string;
  role: Role;
}

export interface Member {
  userId: string;
  role: Role;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface Invitation {
  id: string;
  email: string | null;
  role: InviteRole;
  expiresAt: string;
  usedAt: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED';
}

export class WorkspaceApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'WorkspaceApiError';
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `/api/workspaces${path}`,
    {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new WorkspaceApiError(
      data?.error || 'Unable to complete request',
      response.status
    );
  }

  return data as T;
}

export const workspaceApi = {
  list() {
    return request<{ workspaces: Workspace[] }>('');
  },

  create(name: string) {
    return request<{ workspace: Workspace }>('', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  get(workspaceId: string) {
    return request<{ workspace: Workspace }>(
      `/${encodeURIComponent(workspaceId)}`
    );
  },

  rename(workspaceId: string, name: string) {
    return request<{ workspace: Workspace }>(
      `/${encodeURIComponent(workspaceId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ name }),
      }
    );
  },

  members(workspaceId: string) {
    return request<{ members: Member[] }>(
      `/${encodeURIComponent(workspaceId)}/members`
    );
  },

  invitations(workspaceId: string) {
    return request<{ invitations: Invitation[] }>(
      `/${encodeURIComponent(workspaceId)}/invitations`
    );
  },

  invite(
    workspaceId: string,
    role: InviteRole,
    email?: string
  ) {
    return request<{
      invitation: Omit<Invitation, 'status'>;
      token: string;
      inviteUrl: string;
    }>(
      `/${encodeURIComponent(workspaceId)}/invitations`,
      {
        method: 'POST',
        body: JSON.stringify({
          role,
          ...(email ? { email } : {}),
        }),
      }
    );
  },

  accept(token: string) {
    return request<{
      message: string;
      workspace: Workspace;
    }>('/invitations/accept', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  revoke(workspaceId: string, invitationId: string) {
    return request<{ message: string }>(
      `/${encodeURIComponent(workspaceId)}/invitations/${encodeURIComponent(invitationId)}`,
      {
        method: 'DELETE',
      }
    );
  },

  updateRole(
    workspaceId: string,
    memberId: string,
    role: InviteRole
  ) {
    return request<{
      message: string;
      member: Member;
    }>(
      `/${encodeURIComponent(workspaceId)}/members/${encodeURIComponent(memberId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      }
    );
  },

  removeMember(
    workspaceId: string,
    memberId: string
  ) {
    return request<{ message: string }>(
      `/${encodeURIComponent(workspaceId)}/members/${encodeURIComponent(memberId)}`,
      {
        method: 'DELETE',
      }
    );
  },
};

export function canManageWorkspace(role: Role) {
  return role === 'OWNER' || role === 'ADMIN';
}

export function canManageMember(
  actor: Role,
  target: Role
) {
  if (target === 'OWNER') return false;
  if (actor === 'OWNER') return true;

  return actor === 'ADMIN' &&
    target !== 'ADMIN';
}

export function availableRoles(
  actor: Role
): InviteRole[] {
  if (actor === 'OWNER') {
    return ['ADMIN', 'MEMBER', 'VIEWER'];
  }

  if (actor === 'ADMIN') {
    return ['MEMBER', 'VIEWER'];
  }

  return [];
}

export function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}
