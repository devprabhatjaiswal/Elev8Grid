
import express from 'express';
import cookieParser from 'cookie-parser';

import { checkDatabase } from './db.js';
import { authRouter } from './auth/routes.js';

export function createApp(
  probe: () => Promise<void> = checkDatabase
) {
  const app = express();

  app.disable('x-powered-by');

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  // Application health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Database health check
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

  // Authentication routes
  app.use('/api/auth', authRouter);

  // Unknown routes
  app.use((_req, res) => {
    res.status(404).json({
      error: 'Not found',
    });
  });

  // Global error handler
  const errorHandler: express.ErrorRequestHandler = (
    err,
    _req,
    res,
    _next
  ) => {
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
