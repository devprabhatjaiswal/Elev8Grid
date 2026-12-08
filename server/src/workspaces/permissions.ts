
import { Role } from '@prisma/client';

export const PERMISSIONS = {
  VIEW_WORKSPACE: 'VIEW_WORKSPACE',
  UPDATE_WORKSPACE: 'UPDATE_WORKSPACE',
  DELETE_WORKSPACE: 'DELETE_WORKSPACE',
  MANAGE_BOARDS: 'MANAGE_BOARDS',
  MANAGE_TASKS: 'MANAGE_TASKS',
  INVITE_MEMBERS: 'INVITE_MEMBERS',
  MANAGE_MEMBERS: 'MANAGE_MEMBERS',
} as const;

export type Permission =
  typeof PERMISSIONS[keyof typeof PERMISSIONS];

const rolePermissions: Record<Role, Permission[]> = {
  OWNER: [
    PERMISSIONS.VIEW_WORKSPACE,
    PERMISSIONS.UPDATE_WORKSPACE,
    PERMISSIONS.DELETE_WORKSPACE,
    PERMISSIONS.MANAGE_BOARDS,
    PERMISSIONS.MANAGE_TASKS,
    PERMISSIONS.INVITE_MEMBERS,
    PERMISSIONS.MANAGE_MEMBERS,
  ],

  ADMIN: [
    PERMISSIONS.VIEW_WORKSPACE,
    PERMISSIONS.UPDATE_WORKSPACE,
    PERMISSIONS.MANAGE_BOARDS,
    PERMISSIONS.MANAGE_TASKS,
    PERMISSIONS.INVITE_MEMBERS,
    PERMISSIONS.MANAGE_MEMBERS,
  ],

  MEMBER: [
    PERMISSIONS.VIEW_WORKSPACE,
    PERMISSIONS.MANAGE_TASKS,
  ],

  VIEWER: [
    PERMISSIONS.VIEW_WORKSPACE,
  ],
};

export function hasPermission(
  role: Role,
  permission: Permission
): boolean {
  return rolePermissions[role]?.includes(permission) ?? false;
}

export function canManageRole(
  actorRole: Role,
  targetRole: Role,
  newRole?: Role
): boolean {
  if (targetRole === Role.OWNER) {
    return false;
  }

  if (newRole === Role.OWNER) {
    return false;
  }

  if (actorRole === Role.OWNER) {
    return true;
  }

  if (actorRole === Role.ADMIN) {
    if (targetRole === Role.ADMIN) {
      return false;
    }

    if (newRole === Role.ADMIN) {
      return false;
    }

    return true;
  }

  return false;
}

export function canInviteRole(
  actorRole: Role,
  invitedRole: Role
): boolean {
  if (invitedRole === Role.OWNER) {
    return false;
  }

  if (actorRole === Role.OWNER) {
    return true;
  }

  if (actorRole === Role.ADMIN) {
    return (
      invitedRole === Role.MEMBER ||
      invitedRole === Role.VIEWER
    );
  }

  return false;
}
