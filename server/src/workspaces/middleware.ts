
import type { RequestHandler } from 'express';

import { getDb } from '../db.js';

import {
  hasPermission,
  type Permission,
} from './permissions.js';

export const requireWorkspaceMember: RequestHandler =
  async (req, res, next) => {
    try {
      const workspaceId = req.params.workspaceId;
      const userId = res.locals.userId;

      if (!userId) {
        res.status(401).json({
          error: 'Authentication required',
        });
        return;
      }

      if (!workspaceId) {
        res.status(400).json({
          error: 'Workspace ID is required',
        });
        return;
      }

      const membership =
        await getDb().membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId,
            },
          },
        });

      if (!membership) {
        res.status(403).json({
          error: 'Workspace access denied',
        });
        return;
      }

      res.locals.membership = membership;

      next();
    } catch (error) {
      next(error);
    }
  };

export function requirePermission(
  permission: Permission
): RequestHandler {
  return (_req, res, next) => {
    const membership = res.locals.membership;

    if (!membership) {
      res.status(403).json({
        error: 'Workspace access denied',
      });
      return;
    }

    if (!hasPermission(membership.role, permission)) {
      res.status(403).json({
        error: 'Insufficient permissions',
      });
      return;
    }

    next();
  };
}
