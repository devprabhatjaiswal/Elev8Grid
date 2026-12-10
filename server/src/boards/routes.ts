
import {
  Router,
  type Response,
  type NextFunction,
} from 'express';

import { Prisma } from '@prisma/client';

import {
  requireAuth,
  requireTrustedOrigin,
} from '../auth/middleware.js';

import {
  requireWorkspaceMember,
  requirePermission,
} from '../workspaces/middleware.js';

import {
  PERMISSIONS,
} from '../workspaces/permissions.js';

import {
  requireBoardMember,
  requireBoardPermission,
} from './middleware.js';

import {
  createBoardSchema,
  updateBoardSchema,
  archiveBoardSchema,
  restoreBoardSchema,
  boardQuerySchema,
} from './validation.js';

import {
  BoardError,
  listBoards,
  createBoard,
  getBoardDetails,
  updateBoard,
  archiveBoard,
  restoreBoard,
} from './service.js';

export const boardRouter = Router();

export const workspaceBoardRouter = Router();

function handleBoardError(
  error: unknown,
  res: Response,
  next: NextFunction
) {
  if (error instanceof BoardError) {
    res.status(error.status).json({
      error: error.message,
    });

    return;
  }

  if (
    error instanceof
      Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2034'
  ) {
    res.status(409).json({
      error:
        'Concurrent update detected. Refresh and try again.',
    });

    return;
  }

  next(error);
}

// Workspace-level board routes

workspaceBoardRouter.get(
  '/:workspaceId/boards',

  requireAuth,

  requireWorkspaceMember,

  requirePermission(
    PERMISSIONS.VIEW_WORKSPACE
  ),

  async (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');

    const parsed = boardQuerySchema.safeParse(
      req.query
    );

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid board filter',
      });

      return;
    }

    try {
      const boards = await listBoards(
        req.params.workspaceId,
        res.locals.userId,
        parsed.data.archived === 'true'
      );

      res.json({
        boards,
      });
    } catch (error) {
      handleBoardError(error, res, next);
    }
  }
);

workspaceBoardRouter.post(
  '/:workspaceId/boards',

  requireAuth,

  requireTrustedOrigin,

  requireWorkspaceMember,

  requirePermission(
    PERMISSIONS.MANAGE_BOARDS
  ),

  async (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');

    const parsed = createBoardSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      res.status(400).json({
        error:
          'Board name must contain 2-100 characters',
      });

      return;
    }

    try {
      const board = await createBoard(
        req.params.workspaceId,
        res.locals.userId,
        parsed.data.name
      );

      res.status(201).json({
        board,
      });
    } catch (error) {
      handleBoardError(error, res, next);
    }
  }
);

// Individual board routes

boardRouter.use(requireAuth);

boardRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Get board details

boardRouter.get(
  '/:boardId',

  requireBoardMember,

  requireBoardPermission(
    PERMISSIONS.VIEW_WORKSPACE
  ),

  async (req, res, next) => {
    try {
      const board = await getBoardDetails(
        req.params.boardId,
        res.locals.userId
      );

      res.json({
        board,
      });
    } catch (error) {
      handleBoardError(error, res, next);
    }
  }
);

// Rename board

boardRouter.patch(
  '/:boardId',

  requireTrustedOrigin,

  requireBoardMember,

  requireBoardPermission(
    PERMISSIONS.MANAGE_BOARDS
  ),

  async (req, res, next) => {
    const parsed = updateBoardSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      res.status(400).json({
        error:
          'Invalid board name or expected revision',
      });

      return;
    }

    try {
      const board = await updateBoard(
        req.params.boardId,
        res.locals.userId,
        parsed.data.name,
        parsed.data.expectedRevision
      );

      res.json({
        board,
      });
    } catch (error) {
      handleBoardError(error, res, next);
    }
  }
);

// Archive board

boardRouter.delete(
  '/:boardId',

  requireTrustedOrigin,

  requireBoardMember,

  requireBoardPermission(
    PERMISSIONS.MANAGE_BOARDS
  ),

  async (req, res, next) => {
    const parsed = archiveBoardSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      res.status(400).json({
        error: 'Expected revision is required',
      });

      return;
    }

    try {
      const board = await archiveBoard(
        req.params.boardId,
        res.locals.userId,
        parsed.data.expectedRevision
      );

      res.json({
        message: 'Board archived successfully',
        board,
      });
    } catch (error) {
      handleBoardError(error, res, next);
    }
  }
);

// Restore board

boardRouter.post(
  '/:boardId/restore',

  requireTrustedOrigin,

  requireBoardMember,

  requireBoardPermission(
    PERMISSIONS.MANAGE_BOARDS
  ),

  async (req, res, next) => {
    const parsed = restoreBoardSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      res.status(400).json({
        error: 'Expected revision is required',
      });

      return;
    }

    try {
      const board = await restoreBoard(
        req.params.boardId,
        res.locals.userId,
        parsed.data.expectedRevision
      );

      res.json({
        message: 'Board restored successfully',
        board,
      });
    } catch (error) {
      handleBoardError(error, res, next);
    }
  }
);
