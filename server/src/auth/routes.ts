
import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';

import { getDb } from '../db.js';
import {
  hashPassword,
  verifyPassword,
} from './password.js';

import {
  COOKIE_NAME,
  createToken,
  cookieOptions,
  sessionCookieOptions,
} from './token.js';

import {
  requireAuth,
  requireTrustedOrigin,
} from './middleware.js';

export const authRouter = Router();

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .max(254);

const passwordSchema = z
  .string()
  .min(8)
  .max(72)
  .refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'Password must not exceed 72 bytes'
  );

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: passwordSchema,
}).strict();

const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
}).strict();

const publicUser = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
} as const;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many attempts. Please try again later.',
  },
});

let dummyHash: Promise<string> | undefined;

authRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Register a new user
authRouter.post(
  '/register',
  requireTrustedOrigin,
  authLimiter,
  async (req, res, next) => {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid registration details',
      });
      return;
    }

    try {
      const { name, email, password } = parsed.data;

      const passwordHash = await hashPassword(password);

      const user = await getDb().user.create({
        data: {
          name,
          email,
          passwordHash,
        },
        select: publicUser,
      });

      const token = createToken(user.id);

      res.cookie(
        COOKIE_NAME,
        token,
        sessionCookieOptions()
      );

      res.status(201).json({ user });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        res.status(409).json({
          error: 'Unable to register with this email',
        });
        return;
      }

      next(error);
    }
  }
);

// Login an existing user
authRouter.post(
  '/login',
  requireTrustedOrigin,
  authLimiter,
  async (req, res, next) => {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid login details',
      });
      return;
    }

    try {
      const { email, password } = parsed.data;

      const user = await getDb().user.findUnique({
        where: { email },
      });

      const hash = user?.passwordHash ??
        await (dummyHash ??= hashPassword(
          'elev8grid-dummy-password'
        ));

      const valid = await verifyPassword(password, hash);

      if (!user || !user.passwordHash || !valid) {
        res.status(401).json({
          error: 'Invalid email or password',
        });
        return;
      }

      const token = createToken(user.id);

      res.cookie(
        COOKIE_NAME,
        token,
        sessionCookieOptions()
      );

      res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get the authenticated user
authRouter.get(
  '/me',
  requireAuth,
  async (_req, res, next) => {
    try {
      const user = await getDb().user.findUnique({
        where: {
          id: res.locals.userId,
        },
        select: publicUser,
      });

      if (!user) {
        res.clearCookie(COOKIE_NAME, cookieOptions());

        res.status(401).json({
          error: 'User account not found',
        });
        return;
      }

      res.json({ user });
    } catch (error) {
      next(error);
    }
  }
);

// Logout
authRouter.post(
  '/logout',
  requireTrustedOrigin,
  (_req, res) => {
    res.clearCookie(COOKIE_NAME, cookieOptions());

    res.json({
      message: 'Logged out successfully',
    });
  }
);
