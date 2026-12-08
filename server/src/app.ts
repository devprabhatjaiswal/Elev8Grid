
import express from 'express';
import cookieParser from 'cookie-parser';

import { checkDatabase } from './db.js';
import { authRouter } from './auth/routes.js';

import { workspaceRouter } from './workspaces/routes.js';
import { invitationRouter } from './workspaces/invitations.js';
import { memberRouter } from './workspaces/members.js';

export function createApp(
  probe: () => Promise<void> = checkDatabase
) {
  const app = express();

  app.disable('x-powered-by');

  app.use(express.json({
    limit: '100kb',
  }));

  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
    });
  });

  app.get('/api/health/db', async (_req, res) => {
    try {
      await probe();

      res.status(200).json({
        status: 'ok',
      });
    } catch {
      res.status(503).json({
        status: 'unavailable',
      });
    }
  });

  app.use('/api/auth', authRouter);
  app.use('/api/workspaces', invitationRouter);
  app.use('/api/workspaces', memberRouter);
  app.use('/api/workspaces', workspaceRouter);

  app.use((_req, res) => {
    res.status(404).json({
      error: 'Not found',
    });
  });

  const errorHandler: express.ErrorRequestHandler =
    (err, req, res, _next) => {

      if (process.env.NODE_ENV === 'development') {
        console.error(
          '[API ERROR]',
          req.method,
          req.path,
          err
        );
      }

      const status =
        err.type === 'entity.parse.failed'
          ? 400
          : err.type === 'entity.too.large'
            ? 413
            : 500;

      res.status(status).json({
        error:
          status === 500
            ? 'Internal server error'
            : 'Invalid request body',
      });
    };

  app.use(errorHandler);

  return app;
}

export const app = createApp();
