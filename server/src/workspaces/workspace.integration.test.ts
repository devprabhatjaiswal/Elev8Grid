
import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterEach,
  afterAll,
} from 'vitest';

import request from 'supertest';
import { randomUUID } from 'node:crypto';

import {
  Role,
  type PrismaClient,
} from '@prisma/client';

import type { Express } from 'express';

const TEST_URL = process.env.TEST_DATABASE_URL;
const TEST_DIRECT_URL = process.env.TEST_DIRECT_URL;

const ORIGIN = 'http://localhost:5173';

const TEST_SECRET =
  'elev8grid-integration-test-secret-'.repeat(4);

let db: PrismaClient;
let app: Express;

let createToken: (userId: string) => string;
let cookieName: string;

let ownerId: string;
let adminId: string;
let memberId: string;
let viewerId: string;
let outsiderId: string;
let guestId: string;

let workspaceId: string;
let otherWorkspaceId: string;

let guestEmail: string;

const createdUsers: string[] = [];
const createdWorkspaces: string[] = [];

function verifyTestDatabase(url: string) {
  const parsed = new URL(url);

  if (parsed.pathname !== '/elev8grid_test') {
    throw new Error(
      'Integration tests require the elev8grid_test database.'
    );
  }
}

function session(userId: string) {
  return `${cookieName}=${createToken(userId)}`;
}

function get(path: string, userId: string) {
  return request(app)
    .get(`/api/workspaces${path}`)
    .set('Cookie', session(userId));
}

function post(
  path: string,
  userId: string,
  body: object
) {
  return request(app)
    .post(`/api/workspaces${path}`)
    .set('Cookie', session(userId))
    .set('Origin', ORIGIN)
    .send(body);
}

function patch(
  path: string,
  userId: string,
  body: object
) {
  return request(app)
    .patch(`/api/workspaces${path}`)
    .set('Cookie', session(userId))
    .set('Origin', ORIGIN)
    .send(body);
}

function remove(path: string, userId: string) {
  return request(app)
    .delete(`/api/workspaces${path}`)
    .set('Cookie', session(userId))
    .set('Origin', ORIGIN);
}

async function makeUser(name: string) {
  const user = await db.user.create({
    data: {
      name,
      email: `${randomUUID()}@example.invalid`,
    },
  });

  createdUsers.push(user.id);

  return user;
}

async function makeWorkspace(
  name: string,
  userId: string
) {
  const workspace = await db.workspace.create({
    data: {
      name,
      members: {
        create: {
          userId,
          role: Role.OWNER,
        },
      },
    },
  });

  createdWorkspaces.push(workspace.id);

  return workspace.id;
}

async function createInvitation(
  role: Role = Role.MEMBER,
  email?: string
) {
  const response = await post(
    `/${workspaceId}/invitations`,
    ownerId,
    {
      role,
      ...(email ? { email } : {}),
    }
  );

  expect(response.status).toBe(201);

  expect(typeof response.body.token).toBe('string');

  return response.body;
}

async function cleanup() {
  if (!db) return;

  if (createdWorkspaces.length > 0) {
    await db.workspace.deleteMany({
      where: {
        id: {
          in: createdWorkspaces,
        },
      },
    });

    createdWorkspaces.length = 0;
  }

  if (createdUsers.length > 0) {
    await db.user.deleteMany({
      where: {
        id: {
          in: createdUsers,
        },
      },
    });

    createdUsers.length = 0;
  }
}

describe.skipIf(!TEST_URL || !TEST_DIRECT_URL)(
  'Workspace security integration tests',
  () => {
    beforeAll(async () => {
      verifyTestDatabase(TEST_URL!);
      verifyTestDatabase(TEST_DIRECT_URL!);

      process.env.DATABASE_URL = TEST_URL!;
      process.env.DIRECT_URL = TEST_DIRECT_URL!;

      process.env.JWT_SECRET = TEST_SECRET;
      process.env.APP_ORIGIN = ORIGIN;
      process.env.NODE_ENV = 'test';

      const dbModule = await import('../db.js');

      const appModule = await import('../app.js');

      const tokenModule = await import(
        '../auth/token.js'
      );

      db = dbModule.getDb();
      app = appModule.createApp();

      createToken = tokenModule.createToken;
      cookieName = tokenModule.COOKIE_NAME;

      await db.$connect();
    }, 60000);

    beforeEach(async () => {
      const users = await Promise.all([
        makeUser('Integration Owner'),
        makeUser('Integration Admin'),
        makeUser('Integration Member'),
        makeUser('Integration Viewer'),
        makeUser('Integration Outsider'),
        makeUser('Integration Guest'),
      ]);

      ownerId = users[0].id;
      adminId = users[1].id;
      memberId = users[2].id;
      viewerId = users[3].id;
      outsiderId = users[4].id;
      guestId = users[5].id;

      guestEmail = users[5].email;

      workspaceId = await makeWorkspace(
        'Integration Workspace',
        ownerId
      );

      otherWorkspaceId = await makeWorkspace(
        'Isolated Workspace',
        outsiderId
      );

      await db.membership.createMany({
        data: [
          {
            workspaceId,
            userId: adminId,
            role: Role.ADMIN,
          },
          {
            workspaceId,
            userId: memberId,
            role: Role.MEMBER,
          },
          {
            workspaceId,
            userId: viewerId,
            role: Role.VIEWER,
          },
        ],
      });
    }, 60000);

    afterEach(async () => {
      await cleanup();
    }, 60000);

    afterAll(async () => {
      if (db) {
        try {
          await cleanup();
        } finally {
          await db.$disconnect();
        }
      }
    }, 60000);

    // Authentication and workspace isolation

    describe('Authentication and isolation', () => {
      it('rejects unauthenticated workspace access', async () => {
        const response = await request(app)
          .get('/api/workspaces');

        expect(response.status).toBe(401);
      }, 30000);

      it('allows Owner to access own workspace', async () => {
        const response = await get(
          `/${workspaceId}`,
          ownerId
        );

        expect(response.status).toBe(200);

        expect(
          response.body.workspace.role
        ).toBe(Role.OWNER);
      }, 30000);

      it('blocks access by an unrelated user', async () => {
        const response = await get(
          `/${workspaceId}`,
          outsiderId
        );

        expect(response.status).toBe(403);
      }, 30000);

      it('does not list unrelated workspaces', async () => {
        const response = await get('', ownerId);

        expect(response.status).toBe(200);

        const ids = response.body.workspaces.map(
          (workspace: { id: string }) =>
            workspace.id
        );

        expect(ids).toContain(workspaceId);

        expect(ids).not.toContain(
          otherWorkspaceId
        );
      }, 30000);

      it('blocks cross-workspace member listing', async () => {
        const response = await get(
          `/${otherWorkspaceId}/members`,
          ownerId
        );

        expect(response.status).toBe(403);
      }, 30000);

      it('blocks cross-workspace invitation listing', async () => {
        const response = await get(
          `/${otherWorkspaceId}/invitations`,
          ownerId
        );

        expect(response.status).toBe(403);
      }, 30000);

      it('blocks requests from an untrusted origin', async () => {
        const response = await request(app)
          .patch(`/api/workspaces/${workspaceId}`)
          .set('Cookie', session(ownerId))
          .set('Origin', 'https://untrusted.example')
          .send({
            name: 'Unauthorized change',
          });

        expect(response.status).toBe(403);
      }, 30000);
    });

    // Role-based workspace permissions

    describe('Workspace role enforcement', () => {
      it('allows Owner to rename workspace', async () => {
        const response = await patch(
          `/${workspaceId}`,
          ownerId,
          { name: 'Updated Workspace' }
        );

        expect(response.status).toBe(200);

        const saved = await db.workspace.findUnique({
          where: { id: workspaceId },
        });

        expect(saved?.name).toBe(
          'Updated Workspace'
        );
      }, 30000);

      it('allows Admin to rename workspace', async () => {
        const response = await patch(
          `/${workspaceId}`,
          adminId,
          { name: 'Admin Updated Workspace' }
        );

        expect(response.status).toBe(200);
      }, 30000);

      it('blocks Member from renaming workspace', async () => {
        const response = await patch(
          `/${workspaceId}`,
          memberId,
          { name: 'Forbidden Update' }
        );

        expect(response.status).toBe(403);
      }, 30000);

      it('blocks Viewer from renaming workspace', async () => {
        const response = await patch(
          `/${workspaceId}`,
          viewerId,
          { name: 'Forbidden Update' }
        );

        expect(response.status).toBe(403);

        const saved = await db.workspace.findUnique({
          where: { id: workspaceId },
        });

        expect(saved?.name).toBe(
          'Integration Workspace'
        );
      }, 30000);

      it('allows Viewer to read workspace members', async () => {
        const response = await get(
          `/${workspaceId}/members`,
          viewerId
        );

        expect(response.status).toBe(200);

        expect(response.body.members).toHaveLength(4);
      }, 30000);

      it('blocks Member from creating invitations', async () => {
        const response = await post(
          `/${workspaceId}/invitations`,
          memberId,
          { role: Role.MEMBER }
        );

        expect(response.status).toBe(403);
      }, 30000);

      it('blocks Admin from inviting Admin', async () => {
        const response = await post(
          `/${workspaceId}/invitations`,
          adminId,
          { role: Role.ADMIN }
        );

        expect(response.status).toBe(403);
      }, 30000);

      it('allows Admin to invite Viewer', async () => {
        const response = await post(
          `/${workspaceId}/invitations`,
          adminId,
          { role: Role.VIEWER }
        );

        expect(response.status).toBe(201);
      }, 30000);
    });

    // Invitation security and concurrency

    describe('Invitation security', () => {
      it('stores a hashed invitation token', async () => {
        const result = await createInvitation();

        const saved = await db.invitation.findUnique({
          where: {
            id: result.invitation.id,
          },
        });

        expect(saved).not.toBeNull();

        expect(saved?.tokenHash).not.toBe(
          result.token
        );

        expect(saved?.tokenHash).toMatch(
          /^[a-f0-9]{64}$/i
        );
      }, 30000);

      it('does not expose tokens in invitation listing', async () => {
        const result = await createInvitation();

        const response = await get(
          `/${workspaceId}/invitations`,
          ownerId
        );

        expect(response.status).toBe(200);

        expect(response.text).not.toContain(
          result.token
        );

        expect(response.text).not.toContain(
          'tokenHash'
        );
      }, 30000);

      it('rejects acceptance by the wrong email', async () => {
        const result = await createInvitation(
          Role.MEMBER,
          guestEmail
        );

        const response = await post(
          '/invitations/accept',
          outsiderId,
          { token: result.token }
        );

        expect(response.status).toBe(403);

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: outsiderId,
            },
          },
        });

        expect(membership).toBeNull();

        const invitation = await db.invitation.findUnique({
          where: {
            id: result.invitation.id,
          },
        });

        expect(invitation?.usedAt).toBeNull();
      }, 30000);

      it('accepts an invitation for the correct email', async () => {
        const result = await createInvitation(
          Role.MEMBER,
          guestEmail
        );

        const response = await post(
          '/invitations/accept',
          guestId,
          { token: result.token }
        );

        expect(response.status).toBe(200);

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: guestId,
            },
          },
        });

        expect(membership?.role).toBe(
          Role.MEMBER
        );
      }, 30000);

      it('prevents reuse of an accepted invitation', async () => {
        const result = await createInvitation();

        const first = await post(
          '/invitations/accept',
          guestId,
          { token: result.token }
        );

        const second = await post(
          '/invitations/accept',
          outsiderId,
          { token: result.token }
        );

        expect(first.status).toBe(200);
        expect(second.status).toBe(409);

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: outsiderId,
            },
          },
        });

        expect(membership).toBeNull();
      }, 30000);

      it('rejects expired invitations', async () => {
        const result = await createInvitation();

        await db.invitation.update({
          where: {
            id: result.invitation.id,
          },
          data: {
            expiresAt: new Date(
              Date.now() - 60000
            ),
          },
        });

        const response = await post(
          '/invitations/accept',
          guestId,
          { token: result.token }
        );

        expect([400, 409, 410]).toContain(
          response.status
        );

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: guestId,
            },
          },
        });

        expect(membership).toBeNull();
      }, 30000);

      it('rejects revoked invitations', async () => {
        const result = await createInvitation();

        const revoked = await remove(
          `/${workspaceId}/invitations/${result.invitation.id}`,
          ownerId
        );

        expect(revoked.status).toBe(200);

        const response = await post(
          '/invitations/accept',
          guestId,
          { token: result.token }
        );

        expect(response.status).toBe(404);

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: guestId,
            },
          },
        });

        expect(membership).toBeNull();
      }, 30000);

      it('allows only one concurrent invitation acceptance', async () => {
        const result = await createInvitation();

        const responses = await Promise.all([
          post(
            '/invitations/accept',
            guestId,
            { token: result.token }
          ),

          post(
            '/invitations/accept',
            outsiderId,
            { token: result.token }
          ),
        ]);

        const statuses = responses
          .map(response => response.status)
          .sort((a, b) => a - b);

        expect(statuses).toEqual([200, 409]);

        const count = await db.membership.count({
          where: {
            workspaceId,
            userId: {
              in: [guestId, outsiderId],
            },
          },
        });

        expect(count).toBe(1);

        const saved = await db.invitation.findUnique({
          where: {
            id: result.invitation.id,
          },
        });

        expect(saved?.usedAt).not.toBeNull();
      }, 30000);
    });

    // Member management and access revocation

    describe('Member management security', () => {
      it('allows Owner to promote Member to Admin', async () => {
        const response = await patch(
          `/${workspaceId}/members/${memberId}`,
          ownerId,
          { role: Role.ADMIN }
        );

        expect(response.status).toBe(200);

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: memberId,
            },
          },
        });

        expect(membership?.role).toBe(
          Role.ADMIN
        );
      }, 30000);

      it('blocks Admin privilege escalation', async () => {
        const response = await patch(
          `/${workspaceId}/members/${memberId}`,
          adminId,
          { role: Role.ADMIN }
        );

        expect(response.status).toBe(403);

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: memberId,
            },
          },
        });

        expect(membership?.role).toBe(
          Role.MEMBER
        );
      }, 30000);

      it('protects Owner from demotion', async () => {
        const response = await patch(
          `/${workspaceId}/members/${ownerId}`,
          adminId,
          { role: Role.MEMBER }
        );

        expect(response.status).toBe(403);
      }, 30000);

      it('protects Owner from removal', async () => {
        const response = await remove(
          `/${workspaceId}/members/${ownerId}`,
          adminId
        );

        expect(response.status).toBe(403);

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: ownerId,
            },
          },
        });

        expect(membership?.role).toBe(
          Role.OWNER
        );
      }, 30000);

      it('blocks cross-workspace member modification', async () => {
        const response = await patch(
          `/${otherWorkspaceId}/members/${outsiderId}`,
          ownerId,
          { role: Role.VIEWER }
        );

        expect(response.status).toBe(403);
      }, 30000);

      it('enforces a role change using the existing session', async () => {
        const existingCookie = session(adminId);

        const changed = await patch(
          `/${workspaceId}/members/${adminId}`,
          ownerId,
          { role: Role.VIEWER }
        );

        expect(changed.status).toBe(200);

        const response = await request(app)
          .patch(`/api/workspaces/${workspaceId}`)
          .set('Cookie', existingCookie)
          .set('Origin', ORIGIN)
          .send({
            name: 'Forbidden Rename',
          });

        expect(response.status).toBe(403);
      }, 30000);

      it('revokes workspace access after member removal', async () => {
        const existingCookie = session(memberId);

        const before = await request(app)
          .get(`/api/workspaces/${workspaceId}`)
          .set('Cookie', existingCookie);

        expect(before.status).toBe(200);

        const removed = await remove(
          `/${workspaceId}/members/${memberId}`,
          ownerId
        );

        expect(removed.status).toBe(200);

        const after = await request(app)
          .get(`/api/workspaces/${workspaceId}`)
          .set('Cookie', existingCookie);

        expect(after.status).toBe(403);

        const membership = await db.membership.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId,
              userId: memberId,
            },
          },
        });

        expect(membership).toBeNull();
      }, 30000);
    });
  }
);
