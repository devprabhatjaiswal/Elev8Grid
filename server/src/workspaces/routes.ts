
import { Router } from 'express';
import { Prisma, Role } from '@prisma/client';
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
  hasPermission,
} from './permissions.js';

export const workspaceRouter = Router();

const workspaceSchema = z.object({
  name: z.string().trim().min(2).max(100),
}).strict();

workspaceRouter.use(requireAuth);

workspaceRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// List the authenticated user's workspaces.

workspaceRouter.get('/', async (_req, res, next) => {
  try {
    const memberships =
      await getDb().membership.findMany({
        where: {
          userId: res.locals.userId,
        },
        include: {
          workspace: true,
        },
        orderBy: {
          workspace: {
            createdAt: 'asc',
          },
        },
      });

    const workspaces = memberships.map(membership => ({
      ...membership.workspace,
      role: membership.role,
    }));

    res.json({ workspaces });
  } catch (error) {
    next(error);
  }
});

// Create a workspace and its Owner membership atomically.

workspaceRouter.post(
  '/',
  requireTrustedOrigin,
  async (req, res, next) => {
    const parsed = workspaceSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: 'Workspace name must contain 2–100 characters',
      });
      return;
    }

    try {
      const workspace = await getDb().workspace.create({
        data: {
          name: parsed.data.name,
          members: {
            create: {
              userId: res.locals.userId,
              role: Role.OWNER,
            },
          },
        },
      });

      res.status(201).json({
        workspace: {
          ...workspace,
          role: Role.OWNER,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get a specific workspace.

workspaceRouter.get(
  '/:workspaceId',
  requireWorkspaceMember,
  requirePermission(PERMISSIONS.VIEW_WORKSPACE),
  async (req, res, next) => {
    try {
      const workspace =
        await getDb().workspace.findUnique({
          where: {
            id: req.params.workspaceId,
          },
        });

      if (!workspace) {
        res.status(404).json({
          error: 'Workspace not found',
        });
        return;
      }

      res.json({
        workspace: {
          ...workspace,
          role: res.locals.membership.role,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// Rename a workspace.

workspaceRouter.patch(
  '/:workspaceId',
  requireTrustedOrigin,
  requireWorkspaceMember,
  requirePermission(PERMISSIONS.UPDATE_WORKSPACE),
  async (req, res, next) => {
    const parsed = workspaceSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid workspace name',
      });
      return;
    }

    try {
      const workspaceId = req.params.workspaceId;
      const userId = res.locals.userId;

      const result = await getDb().$transaction(
        async tx => {
          const membership =
            await tx.membership.findUnique({
              where: {
                workspaceId_userId: {
                  workspaceId,
                  userId,
                },
              },
            });

          if (
            !membership ||
            !hasPermission(
              membership.role,
              PERMISSIONS.UPDATE_WORKSPACE
            )
          ) {
            return null;
          }

          const workspace = await tx.workspace.update({
            where: {
              id: workspaceId,
            },
            data: {
              name: parsed.data.name,
            },
          });

          return {
            ...workspace,
            role: membership.role,
          };
        },
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel.Serializable,
          timeout: 15000,
        }
      );

      if (!result) {
        res.status(403).json({
          error: 'Insufficient permissions',
        });
        return;
      }

      res.json({
        workspace: result,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        res.status(409).json({
          error: 'Concurrent update detected. Please retry.',
        });
        return;
      }

      next(error);
    }
  }
);

// List workspace members.

workspaceRouter.get(
  '/:workspaceId/members',
  requireWorkspaceMember,
  requirePermission(PERMISSIONS.VIEW_WORKSPACE),
  async (req, res, next) => {
    try {
      const members =
        await getDb().membership.findMany({
          where: {
            workspaceId: req.params.workspaceId,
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
          orderBy: {
            user: {
              name: 'asc',
            },
          },
        });

      res.json({ members });
    } catch (error) {
      next(error);
    }
  }
);
