
import {
  describe,
  it,
  expect,
} from 'vitest';

import { Role } from '@prisma/client';

import {
  PERMISSIONS,
  hasPermission,
  canManageRole,
  canInviteRole,
} from './permissions.js';

describe('Workspace permission matrix', () => {
  it('allows Owner to perform every workspace action', () => {
    for (const permission of Object.values(PERMISSIONS)) {
      expect(
        hasPermission(Role.OWNER, permission)
      ).toBe(true);
    }
  });

  it('allows Admin to view the workspace', () => {
    expect(
      hasPermission(
        Role.ADMIN,
        PERMISSIONS.VIEW_WORKSPACE
      )
    ).toBe(true);
  });

  it('allows Admin to update workspace settings', () => {
    expect(
      hasPermission(
        Role.ADMIN,
        PERMISSIONS.UPDATE_WORKSPACE
      )
    ).toBe(true);
  });

  it('prevents Admin from deleting the workspace', () => {
    expect(
      hasPermission(
        Role.ADMIN,
        PERMISSIONS.DELETE_WORKSPACE
      )
    ).toBe(false);
  });

  it('allows Admin to manage boards', () => {
    expect(
      hasPermission(
        Role.ADMIN,
        PERMISSIONS.MANAGE_BOARDS
      )
    ).toBe(true);
  });

  it('allows Admin to manage tasks', () => {
    expect(
      hasPermission(
        Role.ADMIN,
        PERMISSIONS.MANAGE_TASKS
      )
    ).toBe(true);
  });

  it('allows Admin to invite members', () => {
    expect(
      hasPermission(
        Role.ADMIN,
        PERMISSIONS.INVITE_MEMBERS
      )
    ).toBe(true);
  });

  it('allows Admin to manage regular members', () => {
    expect(
      hasPermission(
        Role.ADMIN,
        PERMISSIONS.MANAGE_MEMBERS
      )
    ).toBe(true);
  });

  it('allows Member to view the workspace', () => {
    expect(
      hasPermission(
        Role.MEMBER,
        PERMISSIONS.VIEW_WORKSPACE
      )
    ).toBe(true);
  });

  it('allows Member to manage tasks', () => {
    expect(
      hasPermission(
        Role.MEMBER,
        PERMISSIONS.MANAGE_TASKS
      )
    ).toBe(true);
  });

  it('restricts Member administrative permissions', () => {
    const allowed = [
      PERMISSIONS.VIEW_WORKSPACE,
      PERMISSIONS.MANAGE_TASKS,
    ];

    for (const permission of Object.values(PERMISSIONS)) {
      expect(
        hasPermission(Role.MEMBER, permission)
      ).toBe(
        allowed.some(item => item === permission)
      );
    }
  });

  it('restricts Viewer to read-only access', () => {
    for (const permission of Object.values(PERMISSIONS)) {
      expect(
        hasPermission(Role.VIEWER, permission)
      ).toBe(
        permission === PERMISSIONS.VIEW_WORKSPACE
      );
    }
  });
});

describe('Member role management', () => {
  it('allows Owner to promote Member to Admin', () => {
    expect(
      canManageRole(
        Role.OWNER,
        Role.MEMBER,
        Role.ADMIN
      )
    ).toBe(true);
  });

  it('allows Owner to demote Admin to Member', () => {
    expect(
      canManageRole(
        Role.OWNER,
        Role.ADMIN,
        Role.MEMBER
      )
    ).toBe(true);
  });

  it('allows Owner to remove an Admin', () => {
    expect(
      canManageRole(
        Role.OWNER,
        Role.ADMIN
      )
    ).toBe(true);
  });

  it('prevents Owner from assigning another Owner', () => {
    expect(
      canManageRole(
        Role.OWNER,
        Role.MEMBER,
        Role.OWNER
      )
    ).toBe(false);
  });

  it('protects Owner from demotion', () => {
    for (const actor of Object.values(Role)) {
      expect(
        canManageRole(
          actor,
          Role.OWNER,
          Role.MEMBER
        )
      ).toBe(false);
    }
  });

  it('protects Owner from removal', () => {
    for (const actor of Object.values(Role)) {
      expect(
        canManageRole(actor, Role.OWNER)
      ).toBe(false);
    }
  });

  it('allows Admin to change Member to Viewer', () => {
    expect(
      canManageRole(
        Role.ADMIN,
        Role.MEMBER,
        Role.VIEWER
      )
    ).toBe(true);
  });

  it('allows Admin to change Viewer to Member', () => {
    expect(
      canManageRole(
        Role.ADMIN,
        Role.VIEWER,
        Role.MEMBER
      )
    ).toBe(true);
  });

  it('prevents Admin from promoting Member to Admin', () => {
    expect(
      canManageRole(
        Role.ADMIN,
        Role.MEMBER,
        Role.ADMIN
      )
    ).toBe(false);
  });

  it('prevents Admin from assigning Owner role', () => {
    expect(
      canManageRole(
        Role.ADMIN,
        Role.MEMBER,
        Role.OWNER
      )
    ).toBe(false);
  });

  it('prevents Admin from modifying another Admin', () => {
    expect(
      canManageRole(
        Role.ADMIN,
        Role.ADMIN,
        Role.MEMBER
      )
    ).toBe(false);
  });

  it('prevents Admin from removing another Admin', () => {
    expect(
      canManageRole(
        Role.ADMIN,
        Role.ADMIN
      )
    ).toBe(false);
  });

  it('prevents Member from managing other roles', () => {
    for (const target of Object.values(Role)) {
      expect(
        canManageRole(
          Role.MEMBER,
          target,
          Role.VIEWER
        )
      ).toBe(false);
    }
  });

  it('prevents Viewer from managing other roles', () => {
    for (const target of Object.values(Role)) {
      expect(
        canManageRole(
          Role.VIEWER,
          target,
          Role.MEMBER
        )
      ).toBe(false);
    }
  });
});

describe('Invitation role permissions', () => {
  it('allows Owner to invite Admin', () => {
    expect(
      canInviteRole(Role.OWNER, Role.ADMIN)
    ).toBe(true);
  });

  it('allows Owner to invite Member', () => {
    expect(
      canInviteRole(Role.OWNER, Role.MEMBER)
    ).toBe(true);
  });

  it('allows Owner to invite Viewer', () => {
    expect(
      canInviteRole(Role.OWNER, Role.VIEWER)
    ).toBe(true);
  });

  it('prevents Owner invitations', () => {
    for (const actor of Object.values(Role)) {
      expect(
        canInviteRole(actor, Role.OWNER)
      ).toBe(false);
    }
  });

  it('allows Admin to invite Member', () => {
    expect(
      canInviteRole(Role.ADMIN, Role.MEMBER)
    ).toBe(true);
  });

  it('allows Admin to invite Viewer', () => {
    expect(
      canInviteRole(Role.ADMIN, Role.VIEWER)
    ).toBe(true);
  });

  it('prevents Admin from inviting another Admin', () => {
    expect(
      canInviteRole(Role.ADMIN, Role.ADMIN)
    ).toBe(false);
  });

  it('prevents Member from creating invitations', () => {
    for (const target of Object.values(Role)) {
      expect(
        canInviteRole(Role.MEMBER, target)
      ).toBe(false);
    }
  });

  it('prevents Viewer from creating invitations', () => {
    for (const target of Object.values(Role)) {
      expect(
        canInviteRole(Role.VIEWER, target)
      ).toBe(false);
    }
  });
});
