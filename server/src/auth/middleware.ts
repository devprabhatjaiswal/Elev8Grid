
import type { RequestHandler } from 'express';
import { COOKIE_NAME, verifyToken } from './token.js';

export const requireAuth: RequestHandler = (
  req,
  res,
  next
) => {
  const token = req.cookies?.[COOKIE_NAME];

  if (typeof token !== 'string') {
    res.status(401).json({
      error: 'Authentication required',
    });
    return;
  }

  try {
    res.locals.userId = verifyToken(token);
    next();
  } catch {
    res.status(401).json({
      error: 'Invalid or expired session',
    });
  }
};

export const requireTrustedOrigin: RequestHandler = (
  req,
  res,
  next
) => {
  const origin = req.get('origin');

  const allowedOrigin =
    process.env.APP_ORIGIN || 'http://localhost:5173';

  if (origin !== allowedOrigin) {
    res.status(403).json({
      error: 'Untrusted request origin',
    });
    return;
  }

  next();
};
