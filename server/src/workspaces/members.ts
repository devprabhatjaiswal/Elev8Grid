
import { Router } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod';

import {
  requireAuth,
  requireTrustedOrigin,
} from '../auth/middleware.js';

import {
  requireWorkspaceMember,
  requirePermission,
} from './middleware.js';

import {
  PERMISSIONS,
  canManageRole,
} from './permissions.js';

import {
  WorkspaceError,
  workspaceTransaction,
  lockWorkspace,
  handleWorkspaceError,
} from './transaction.js';

export const memberRouter = Router();

const roleSchema = z.object({
  role: z.enum([
    'ADMIN',
    'MEMBER',
    'VIEWER',
  ]),
}).strict();

memberRouter.use(requireAuth);

memberRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Update a workspace member's role.

memberRouter.patch(
  '/:workspaceId/members/:memberId',
  requireTrustedOrigin,
  requireWorkspaceMember,
  requirePermission(PERMISSIONS.MANAGE_MEMBERS),

  async (req, res, next) => {
    const parsed = roleSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid member role',
      });
      return;
    }

    try {
      const { workspaceId, memberId } = req.params;
      const actorId = res.locals.userId;
      const newRole = parsed.data.role;

      if (actorId === memberId) {
        throw new WorkspaceError(
          403,
          'You cannot modify your own role'
        );
      }

      const member = await workspaceTransaction(
        async tx => {
          await lockWorkspace(tx, workspaceId);

          const actor = await tx.membership.findUnique({
            where: {
              workspaceId_userId: {
                workspaceId,
                userId: actorId,
              },
            },
          });

          if (!actor) {
            throw new WorkspaceError(
              403,
              'Workspace access denied'
            );
          }

          const target = await tx.membership.findUnique({
            where: {
              workspaceId_userId: {
                workspaceId,
                userId: memberId,
              },
            },
          });

          if (!target) {
            throw new WorkspaceError(
              404,
              'Workspace member not found'
            );
          }

          if (
            !canManageRole(
              actor.role,
              target.role,
              newRole
            )
          ) {
            throw new WorkspaceError(
              403,
              'You cannot modify this member role'
            );
          }

          return tx.membership.update({
            where: {
              workspaceId_userId: {
                workspaceId,
                userId: memberId,
              },
            },
            data: {
              role: newRole,
            },
            select: {
              userId: true,
              role: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          });
        }
      );

      res.json({
        message: 'Member role updated successfully',
        member,
      });

    } catch (error) {
      handleWorkspaceError(error, res, next);
    }
  }
);

// Remove a workspace member.

memberRouter.delete(
  '/:workspaceId/members/:memberId',
  requireTrustedOrigin,
  requireWorkspaceMember,
  requirePermission(PERMISSIONS.MANAGE_MEMBERS),

  async (req, res, next) => {
    try {
      const { workspaceId, memberId } = req.params;
      const actorId = res.locals.userId;

      if (actorId === memberId) {
        throw new WorkspaceError(
          403,
          'You cannot remove yourself'
        );
      }

      await workspaceTransaction(async tx => {
        await lockWorkspace(tx, workspaceId);

        const actor = await tx.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: actorId,
            },
          },
        });

        if (!actor) {
          throw new WorkspaceError(
            403,
            'Workspace access denied'
          );
        }

        const target = await tx.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: memberId,
            },
          },
        });

        if (!target) {
          throw new WorkspaceError(
            404,
            'Workspace member not found'
          );
        }

        if (
          target.role === Role.OWNER ||
          !canManageRole(actor.role, target.role)
        ) {
          throw new WorkspaceError(
            403,
            'You cannot remove this member'
          );
        }

        await tx.membership.delete({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: memberId,
            },
          },
        });
      });

      res.json({
        message: 'Member removed successfully',
      });

    } catch (error) {
      handleWorkspaceError(error, res, next);
    }
  }
);
