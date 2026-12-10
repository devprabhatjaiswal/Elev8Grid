import { operationsRouter, notificationRouter } from './boards/operations.js';

import express, {
  type ErrorRequestHandler,
} from 'express';

import cookieParser from 'cookie-parser';

import { checkDatabase } from './db.js';

import { authRouter } from './auth/routes.js';

import { workspaceRouter } from './workspaces/routes.js';

import { invitationRouter } from './workspaces/invitations.js';

import { memberRouter } from './workspaces/members.js';

import {
  boardRouter,
  workspaceBoardRouter,
} from './boards/routes.js';

type DatabaseCheck = () => Promise<void>;

export function createApp(
  databaseCheck: DatabaseCheck = checkDatabase
) {
  const app = express();

  app.disable('x-powered-by');

  app.use(
    express.json({
      limit: '100kb',
    })
  );

  app.use(cookieParser());

  // API health check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
    });
  });

  // Database health check
  app.get('/api/health/db', async (_req, res) => {
    try {
      await databaseCheck();

      res.status(200).json({
        status: 'ok',
      });
    } catch {
      res.status(503).json({
        status: 'unavailable',
      });
    }
  });

  // Authentication routes
  app.use('/api/auth', authRouter);

  // Workspace board routes
  app.use('/api/workspaces', workspaceBoardRouter);

  // Workspace invitation routes
  app.use('/api/workspaces', invitationRouter);

  // Workspace member management routes
  app.use('/api/workspaces', memberRouter);

  // Workspace management routes
  app.use('/api/workspaces', workspaceRouter);

  // Individual board routes
  app.use('/api/boards', operationsRouter);
  app.use('/api/boards', boardRouter);
  app.use('/api/notifications', notificationRouter);

  // Unknown API endpoints
  app.use((_req, res) => {
    res.status(404).json({
      error: 'Not found',
    });
  });

  // Central error handler
  const errorHandler: ErrorRequestHandler = (
    error,
    _req,
    res,
    next
  ) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (error?.type === 'entity.parse.failed') {
      res.status(400).json({
        error: 'Invalid JSON request',
      });

      return;
    }

    if (error?.type === 'entity.too.large') {
      res.status(413).json({
        error: 'Request body is too large',
      });

      return;
    }

    if (process.env.NODE_ENV !== 'test') {
      console.error(
        '[API ERROR]',
        error instanceof Error
          ? error.name
          : 'Unknown error'
      );
    }

    res.status(500).json({
      error: 'Internal server error',
    });
  };

  app.use(errorHandler);

  return app;
}

export const app = createApp();
