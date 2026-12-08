
import 'dotenv/config';
import jwt from 'jsonwebtoken';
import type { CookieOptions } from 'express';

export const COOKIE_NAME = 'elev8grid_session';

const SESSION_DURATION = 60 * 60;

function getSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 64) {
    throw new Error('A secure JWT_SECRET is required');
  }

  return secret;
}

export function createToken(userId: string): string {
  return jwt.sign({}, getSecret(), {
    subject: userId,
    algorithm: 'HS256',
    issuer: 'elev8grid',
    audience: 'elev8grid-client',
    expiresIn: SESSION_DURATION,
  });
}

export function verifyToken(token: string): string {
  const payload = jwt.verify(token, getSecret(), {
    algorithms: ['HS256'],
    issuer: 'elev8grid',
    audience: 'elev8grid-client',
  });

  if (
    typeof payload === 'string' ||
    typeof payload.sub !== 'string'
  ) {
    throw new Error('Invalid authentication token');
  }

  return payload.sub;
}

export function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  };
}

export function sessionCookieOptions(): CookieOptions {
  return {
    ...cookieOptions(),
    maxAge: SESSION_DURATION * 1000,
  };
}
