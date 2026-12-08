
import { Router } from 'express';
import { randomBytes, createHash } from 'node:crypto';
import { Role } from '@prisma/client';
import { z } from 'zod';

import { getDb } from '../db.js';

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
  canInviteRole,
} from './permissions.js';

import {
  WorkspaceError,
  workspaceTransaction,
  lockWorkspace,
  handleWorkspaceError,
} from './transaction.js';

export const invitationRouter = Router();

const INVITATION_DURATION =
  7 * 24 * 60 * 60 * 1000;

const invitationSchema = z.object({
  email: z.string()
    .trim()
    .toLowerCase()
    .email()
    .max(254)
    .optional(),

  role: z.enum([
    'ADMIN',
    'MEMBER',
    'VIEWER',
  ]).default('MEMBER'),
}).strict();

const acceptSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
}).strict();

function hashToken(token: string): string {
  return createHash('sha256')
    .update(token)
    .digest('hex');
}

invitationRouter.use(requireAuth);

invitationRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Create an invitation.

invitationRouter.post(
  '/:workspaceId/invitations',
  requireTrustedOrigin,
  requireWorkspaceMember,
  requirePermission(PERMISSIONS.INVITE_MEMBERS),

  async (req, res, next) => {
    const parsed = invitationSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid invitation details',
      });
      return;
    }

    try {
      const workspaceId = req.params.workspaceId;
      const userId = res.locals.userId;

      const { email, role } = parsed.data;

      const token = randomBytes(32).toString('hex');
      const tokenHash = hashToken(token);

      const expiresAt = new Date(
        Date.now() + INVITATION_DURATION
      );

      const invitation = await workspaceTransaction(
        async tx => {
          await lockWorkspace(tx, workspaceId);

          const actor = await tx.membership.findUnique({
            where: {
              workspaceId_userId: {
                workspaceId,
                userId,
              },
            },
          });

          if (
            !actor ||
            !canInviteRole(actor.role, role)
          ) {
            throw new WorkspaceError(
              403,
              'You cannot invite users with this role'
            );
          }

          if (email) {
            const existingMember =
              await tx.membership.findFirst({
                where: {
                  workspaceId,
                  user: { email },
                },
              });

            if (existingMember) {
              throw new WorkspaceError(
                409,
                'User is already a workspace member'
              );
            }
          }

          return tx.invitation.create({
            data: {
              workspaceId,
              email,
              tokenHash,
              role,
              expiresAt,
            },
            select: {
              id: true,
              workspaceId: true,
              email: true,
              role: true,
              expiresAt: true,
              usedAt: true,
            },
          });
        }
      );

      const origin =
        process.env.APP_ORIGIN ||
        'http://localhost:5173';

      const inviteUrl = new URL('/', origin);

      inviteUrl.hash = `invite=${token}`;

      res.status(201).json({
        invitation,
        token,
        inviteUrl: inviteUrl.toString(),
      });

    } catch (error) {
      handleWorkspaceError(error, res, next);
    }
  }
);

// List workspace invitations.
// Never expose stored token hashes.

invitationRouter.get(
  '/:workspaceId/invitations',
  requireWorkspaceMember,
  requirePermission(PERMISSIONS.INVITE_MEMBERS),

  async (req, res, next) => {
    try {
      const invitations =
        await getDb().invitation.findMany({
          where: {
            workspaceId: req.params.workspaceId,
          },
          select: {
            id: true,
            email: true,
            role: true,
            expiresAt: true,
            usedAt: true,
          },
          orderBy: {
            expiresAt: 'desc',
          },
        });

      const now = Date.now();

      res.json({
        invitations: invitations.map(invitation => ({
          ...invitation,

          status: invitation.usedAt
            ? 'ACCEPTED'
            : invitation.expiresAt.getTime() <= now
              ? 'EXPIRED'
              : 'PENDING',
        })),
      });

    } catch (error) {
      next(error);
    }
  }
);

// Accept an invitation.

invitationRouter.post(
  '/invitations/accept',
  requireTrustedOrigin,

  async (req, res, next) => {
    const parsed = acceptSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid invitation token',
      });
      return;
    }

    try {
      const userId = res.locals.userId;
      const tokenHash = hashToken(parsed.data.token);

      const result = await workspaceTransaction(
        async tx => {
          const initialInvitation =
            await tx.invitation.findUnique({
              where: { tokenHash },
            });

          if (!initialInvitation) {
            throw new WorkspaceError(
              404,
              'Invitation not found'
            );
          }

          await lockWorkspace(
            tx,
            initialInvitation.workspaceId
          );

          const invitation =
            await tx.invitation.findUnique({
              where: { tokenHash },
            });

          if (!invitation) {
            throw new WorkspaceError(
              404,
              'Invitation not found'
            );
          }

          if (invitation.usedAt) {
            throw new WorkspaceError(
              409,
              'Invitation has already been used'
            );
          }

          if (
            invitation.expiresAt.getTime() <= Date.now()
          ) {
            throw new WorkspaceError(
              410,
              'Invitation has expired'
            );
          }

          if (invitation.role === Role.OWNER) {
            throw new WorkspaceError(
              403,
              'Invalid invitation role'
            );
          }

          const user = await tx.user.findUnique({
            where: { id: userId },
            select: {
              id: true,
              email: true,
            },
          });

          if (!user) {
            throw new WorkspaceError(
              401,
              'User account not found'
            );
          }

          if (
            invitation.email &&
            invitation.email.toLowerCase() !==
              user.email.toLowerCase()
          ) {
            throw new WorkspaceError(
              403,
              'Invitation belongs to another email address'
            );
          }

          const existingMember =
            await tx.membership.findUnique({
              where: {
                workspaceId_userId: {
                  workspaceId: invitation.workspaceId,
                  userId,
                },
              },
            });

          if (existingMember) {
            throw new WorkspaceError(
              409,
              'You are already a workspace member'
            );
          }

          const now = new Date();

          const consumed =
            await tx.invitation.updateMany({
              where: {
                id: invitation.id,
                usedAt: null,
                expiresAt: { gt: now },
              },
              data: {
                usedAt: now,
              },
            });

          if (consumed.count !== 1) {
            throw new WorkspaceError(
              409,
              'Invitation is no longer available'
            );
          }

          const membership =
            await tx.membership.create({
              data: {
                workspaceId: invitation.workspaceId,
                userId,
                role: invitation.role,
              },
              include: {
                workspace: true,
              },
            });

          return {
            ...membership.workspace,
            role: membership.role,
          };
        }
      );

      res.status(200).json({
        message: 'Workspace invitation accepted',
        workspace: result,
      });

    } catch (error) {
      handleWorkspaceError(error, res, next);
    }
  }
);

// Revoke an unused invitation.

invitationRouter.delete(
  '/:workspaceId/invitations/:invitationId',
  requireTrustedOrigin,
  requireWorkspaceMember,
  requirePermission(PERMISSIONS.INVITE_MEMBERS),

  async (req, res, next) => {
    try {
      const { workspaceId, invitationId } = req.params;
      const userId = res.locals.userId;

      await workspaceTransaction(async tx => {
        await lockWorkspace(tx, workspaceId);

        const actor = await tx.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId,
            },
          },
        });

        const invitation =
          await tx.invitation.findFirst({
            where: {
              id: invitationId,
              workspaceId,
            },
          });

        if (!invitation) {
          throw new WorkspaceError(
            404,
            'Invitation not found'
          );
        }

        if (
          !actor ||
          !canInviteRole(actor.role, invitation.role)
        ) {
          throw new WorkspaceError(
            403,
            'Insufficient permissions'
          );
        }

        if (invitation.usedAt) {
          throw new WorkspaceError(
            409,
            'Accepted invitations cannot be revoked'
          );
        }

        await tx.invitation.delete({
          where: {
            id: invitation.id,
          },
        });
      });

      res.json({
        message: 'Invitation revoked successfully',
      });

    } catch (error) {
      handleWorkspaceError(error, res, next);
    }
  }
);
