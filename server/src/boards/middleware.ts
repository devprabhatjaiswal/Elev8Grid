
import type { RequestHandler } from 'express';

import { getDb } from '../db.js';

import {
  hasPermission,
  type Permission,
} from '../workspaces/permissions.js';

import { boardIdSchema } from './validation.js';

export const requireBoardMember: RequestHandler =
  async (req, res, next) => {
    try {
      const userId = res.locals.userId;

      if (!userId) {
        res.status(401).json({
          error: 'Authentication required',
        });

        return;
      }

      const parsed = boardIdSchema.safeParse(
        req.params.boardId
      );

      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid board ID',
        });

        return;
      }

      const board = await getDb().board.findFirst({
        where: {
          id: parsed.data,
          workspace: {
            members: {
              some: {
                userId,
              },
            },
          },
        },
        include: {
          workspace: {
            select: {
              members: {
                where: {
                  userId,
                },
                select: {
                  role: true,
                },
              },
            },
          },
        },
      });

      if (!board || !board.workspace.members[0]) {
        res.status(404).json({
          error: 'Board not found',
        });

        return;
      }

      res.locals.board = {
        id: board.id,
        workspaceId: board.workspaceId,
        name: board.name,
        revision: board.revision,
        archivedAt: board.archivedAt,
      };

      res.locals.boardRole =
        board.workspace.members[0].role;

      next();
    } catch (error) {
      next(error);
    }
  };

export function requireBoardPermission(
  permission: Permission
): RequestHandler {
  return (_req, res, next) => {
    const role = res.locals.boardRole;

    if (!role || !hasPermission(role, permission)) {
      res.status(403).json({
        error: 'Insufficient permissions',
      });

      return;
    }

    next();
  };
}
