
import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from 'vitest';

import request from 'supertest';
import jwt from 'jsonwebtoken';
import { Prisma } from '@prisma/client';

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  findUnique: vi.fn(),
}));

vi.mock('../db.js', () => ({
  getDb: () => ({
    user: mocks,
  }),
  checkDatabase: async () => {},
}));

import { createApp } from '../app.js';

import {
  hashPassword,
  verifyPassword,
} from './password.js';

import {
  createToken,
  verifyToken,
  COOKIE_NAME,
} from './token.js';

const ORIGIN = 'http://localhost:5173';
const SECRET = 'test-secret-'.repeat(8);

const user = {
  id: 'test-user-001',
  name: 'Test User',
  email: 'test@example.invalid',
  createdAt: new Date('2026-01-01'),
};

const credentials = {
  email: user.email,
  password: 'TestPassword@123',
};

const app = createApp(async () => {});

beforeEach(() => {
  vi.resetAllMocks();

  process.env.JWT_SECRET = SECRET;
  process.env.APP_ORIGIN = ORIGIN;
  process.env.NODE_ENV = 'test';
});

describe('Password security', () => {
  it('hashes passwords instead of storing plain text', async () => {
    const hash = await hashPassword(credentials.password);

    expect(hash).not.toBe(credentials.password);
    expect(hash).toMatch(/^\$2[aby]\$/);
  });

  it('verifies a correct password', async () => {
    const hash = await hashPassword(credentials.password);

    expect(
      await verifyPassword(credentials.password, hash)
    ).toBe(true);
  });

  it('rejects an incorrect password', async () => {
    const hash = await hashPassword(credentials.password);

    expect(
      await verifyPassword('WrongPassword123', hash)
    ).toBe(false);
  });
});

describe('JWT security', () => {
  it('creates a valid token for a user', () => {
    const token = createToken(user.id);

    expect(verifyToken(token)).toBe(user.id);
  });

  it('rejects an invalid token', () => {
    expect(() => verifyToken('invalid-token')).toThrow();
  });

  it('rejects a token signed with another secret', () => {
    const token = jwt.sign({}, 'different-secret', {
      subject: user.id,
      issuer: 'elev8grid',
      audience: 'elev8grid-client',
      algorithm: 'HS256',
      expiresIn: '1h',
    });

    expect(() => verifyToken(token)).toThrow();
  });

  it('rejects an expired token', () => {
    const token = jwt.sign({}, SECRET, {
      subject: user.id,
      issuer: 'elev8grid',
      audience: 'elev8grid-client',
      algorithm: 'HS256',
      expiresIn: -1,
    });

    expect(() => verifyToken(token)).toThrow();
  });
});

describe('Registration API', () => {
  it('registers a valid user without exposing password hash', async () => {
    mocks.create.mockResolvedValue(user);

    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: user.name,
        ...credentials,
      });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe(user.email);
    expect(response.body.user.passwordHash).toBeUndefined();

    const stored = mocks.create.mock.calls[0][0].data;

    expect(stored.passwordHash).not.toBe(credentials.password);

    expect(
      await verifyPassword(
        credentials.password,
        stored.passwordHash
      )
    ).toBe(true);

    expect(
      String(response.headers['set-cookie'])
    ).toContain('HttpOnly');
  });

  it('rejects an invalid email', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: user.name,
        email: 'invalid-email',
        password: credentials.password,
      });

    expect(response.status).toBe(400);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('rejects a short password', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: user.name,
        email: user.email,
        password: '123',
      });

    expect(response.status).toBe(400);
  });

  it('rejects duplicate email registration', async () => {
    mocks.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '6.19.0',
        }
      )
    );

    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: user.name,
        ...credentials,
      });

    expect(response.status).toBe(409);
  });
});

describe('Login API', () => {
  it('authenticates valid credentials', async () => {
    mocks.findUnique.mockResolvedValue({
      ...user,
      passwordHash: await hashPassword(credentials.password),
    });

    const response = await request(app)
      .post('/api/auth/login')
      .set('Origin', ORIGIN)
      .send(credentials);

    expect(response.status).toBe(200);
    expect(response.body.user.id).toBe(user.id);
    expect(response.body.user.passwordHash).toBeUndefined();

    expect(
      String(response.headers['set-cookie'])
    ).toContain(COOKIE_NAME);
  });

  it('rejects incorrect credentials', async () => {
    mocks.findUnique.mockResolvedValue({
      ...user,
      passwordHash: await hashPassword(credentials.password),
    });

    const response = await request(app)
      .post('/api/auth/login')
      .set('Origin', ORIGIN)
      .send({
        email: user.email,
        password: 'IncorrectPassword123',
      });

    expect(response.status).toBe(401);
  });

  it('rejects an unknown account', async () => {
    mocks.findUnique.mockResolvedValue(null);

    const response = await request(app)
      .post('/api/auth/login')
      .set('Origin', ORIGIN)
      .send(credentials);

    expect(response.status).toBe(401);
    expect(response.body.error).toBe(
      'Invalid email or password'
    );
  });
});

describe('Protected routes and session security', () => {
  it('rejects unauthenticated profile access', async () => {
    const response = await request(app)
      .get('/api/auth/me');

    expect(response.status).toBe(401);
  });

  it('allows authenticated profile access', async () => {
    mocks.findUnique.mockResolvedValue(user);

    const token = createToken(user.id);

    const response = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${COOKIE_NAME}=${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.id).toBe(user.id);
  });

  it('rejects a tampered session cookie', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${COOKIE_NAME}=invalid-token`);

    expect(response.status).toBe(401);
  });

  it('rejects requests from an untrusted origin', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://untrusted.example')
      .send(credentials);

    expect(response.status).toBe(403);
  });

  it('clears the session cookie on logout', async () => {
    const token = createToken(user.id);

    const response = await request(app)
      .post('/api/auth/logout')
      .set('Origin', ORIGIN)
      .set('Cookie', `${COOKIE_NAME}=${token}`);

    expect(response.status).toBe(200);

    expect(
      String(response.headers['set-cookie'])
    ).toContain(`${COOKIE_NAME}=;`);
  });

  it('prevents caching of authentication responses', async () => {
    const response = await request(app)
      .get('/api/auth/me');

    expect(response.headers['cache-control']).toBe('no-store');
  });
});
