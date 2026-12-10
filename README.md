
# Elev8Grid

### Plan. Collaborate. Elevate.

Elev8Grid is a real-time collaborative task board
application being developed to help teams organize,
manage and track their work within shared workspaces.

The project is developed as part of the Elevexa AI
Full Stack Developer recruitment assignment.

## Project Status

Currently under active development.

Completed modules:

- Application foundation
- PostgreSQL database integration
- User authentication
- Workspace management
- Role-based access control
- Secure workspace invitations
- Member management
- Workspace frontend interface
- Automated workspace security testing

The current task board is a read-only demonstration.
Persistent board and task management will be implemented
in the next development stage.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Database Hosting | Neon |
| ORM | Prisma |
| Authentication | JWT, bcryptjs |
| Validation | Zod |
| Testing | Vitest, Supertest |
| Version Control | Git, GitHub |
| Real-Time Communication | Socket.IO (planned) |
| Offline Storage | IndexedDB (planned) |

## Features

### Authentication

- User registration
- Email and password login
- Password hashing using bcrypt
- JWT-based authentication
- HTTP-only session cookies
- Session verification
- Logout functionality
- Input validation
- Authentication rate limiting
- Trusted-origin validation
- Protected API endpoints

### Workspace Management

- Create workspaces
- View accessible workspaces
- Switch between workspaces
- Remember selected workspace
- Rename workspaces
- View workspace members
- Workspace-specific authorization
- Cross-workspace data isolation

### Role-Based Access Control

Elev8Grid supports four workspace roles:

- Owner
- Admin
- Member
- Viewer

| Permission | Owner | Admin | Member | Viewer |
| --- | --- | --- | --- | --- |
| View workspace | Yes | Yes | Yes | Yes |
| View members | Yes | Yes | Yes | Yes |
| Update workspace | Yes | Yes | No | No |
| Manage boards* | Yes | Yes | No | No |
| Manage tasks* | Yes | Yes | Yes | No |
| Invite members | Yes | Yes | No | No |
| Manage regular members | Yes | Yes | No | No |
| Manage administrators | Yes | No | No | No |
| Delete workspace* | Yes | No | No | No |

*Permission definitions are implemented.
The corresponding board, task and workspace deletion
operations are not yet available.

Additional security rules:

- Owners cannot be removed or demoted.
- Admins cannot assign Owner privileges.
- Admins cannot promote users to Admin.
- Admins cannot modify or remove other Admins.
- Members and Viewers cannot manage workspace roles.
- Permissions are checked on the backend.
- Membership is checked against the database.

### Workspace Invitations

- Generate secure invitation links.
- Assign an invitation role.
- Optionally restrict invitations to an email address.
- Store hashed invitation tokens.
- Return raw invitation tokens only when created.
- Support invitation expiration.
- Prevent invitation reuse.
- Revoke pending invitations.
- Accept invitations through authenticated accounts.
- Protect against concurrent invitation acceptance.

Invitations are currently shared manually using
generated links. Automated email delivery is not
implemented.

### Member Management

- Display workspace members and their roles.
- Update permitted member roles.
- Remove permitted workspace members.
- Protect the workspace Owner.
- Prevent unauthorized privilege escalation.
- Enforce updated permissions on subsequent requests.
- Deny workspace access after membership removal.

### Frontend Interface

- Responsive authentication pages
- Workspace dashboard
- Workspace switcher
- Workspace creation dialog
- Team members page
- Invitation generation dialog
- Invitation acceptance page
- Workspace settings
- Role-aware interface controls
- API connectivity indicator
- Loading and error states
- Sample task board
- Sample task search and filters
- Task details preview

## Project Architecture

Elev8Grid uses a client-server architecture.

    React + TypeScript Client
                |
                | HTTP / JSON
                v
        Express REST API
                |
                v
     Authentication Middleware
                |
                v
     Workspace Authorization
                |
                v
         Business Logic
                |
                v
            Prisma ORM
                |
                v
       PostgreSQL Database

Future real-time communication will use Socket.IO.

The database remains the authoritative source of
workspace membership and persistent application data.

## Project Structure

    Elev8Grid/
    |
    |-- client/
    |   |-- src/
    |   |   |-- auth/
    |   |   |-- components/
    |   |   |-- workspaces/
    |   |   |-- data.ts
    |   |   |-- main.tsx
    |   |   |-- style.css
    |   |   |-- useHealth.ts
    |   |   |-- vite-env.d.ts
    |   |-- index.html
    |   |-- package.json
    |   |-- tsconfig.json
    |   |-- vite.config.ts
    |
    |-- server/
    |   |-- prisma/
    |   |   |-- migrations/
    |   |   |-- schema.prisma
    |   |   |-- seed.ts
    |   |   |-- check.ts
    |   |-- src/
    |   |   |-- auth/
    |   |   |-- workspaces/
    |   |   |-- app.ts
    |   |   |-- app.test.ts
    |   |   |-- db.ts
    |   |   |-- index.ts
    |   |-- .env.example
    |   |-- package.json
    |   |-- tsconfig.json
    |   |-- tsconfig.build.json
    |
    |-- .gitignore
    |-- .gitattributes
    |-- README.md
    |-- PROGRESS.md
    |-- AI_USAGE.md
    |-- package.json
    |-- package-lock.json

## Database Design

The PostgreSQL schema contains the following models:

| Model | Purpose |
| --- | --- |
| User | User accounts |
| Workspace | Shared team workspaces |
| Membership | Workspace roles |
| Invitation | Secure workspace invitations |
| Board | Project boards |
| BoardList | Board columns |
| Card | Individual tasks |
| Assignment | Task assignees |
| Label | Workspace labels |
| CardLabel | Card-label relationships |
| ChecklistItem | Task checklist items |
| Comment | Task discussions |
| Activity | Change history |
| Operation | Operation deduplication |
| Notification | User notifications |

Some models are reserved for upcoming modules and
are not yet exposed through application APIs.

## Getting Started

### Prerequisites

- Node.js compatible with package.json engines
- npm
- Git
- PostgreSQL database or Neon account

Development has been tested using Node.js v24.20.0.

### 1. Clone the Repository

```bash
git clone https://github.com/devprabhatjaiswal/Elev8Grid.git
cd Elev8Grid
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Create server/.env using server/.env.example.

Windows CMD:

```cmd
copy server\.env.example server\.env
```

Required configuration:

```env
DATABASE_URL="YOUR_POOLED_POSTGRESQL_URL"
DIRECT_URL="YOUR_DIRECT_POSTGRESQL_URL"
JWT_SECRET="YOUR_SECURE_RANDOM_SECRET"
JWT_EXPIRES_IN="1h"
NODE_ENV="development"
APP_ORIGIN="http://localhost:5173"
```

Generate a secure random JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

The current authentication implementation uses a
fixed one-hour session duration.

Never commit actual environment credentials.

### 4. Initialize the Database

```bash
npm run db:generate
npm run db:deploy
```

Optional demonstration data:

```bash
npm run db:seed
```

The seed script does not create usable login
credentials. Register an account through the
application to access the workspace interface.

### 5. Start the Application

```bash
npm run dev
```

Development URLs:

- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- API Health: http://localhost:4000/api/health
- Database Health: http://localhost:4000/api/health/db

## API Reference

### Health Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/health | API health |
| GET | /api/health/db | Database health |

### Authentication Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user |
| POST | /api/auth/logout | Logout |

### Workspace Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/workspaces | List accessible workspaces |
| POST | /api/workspaces | Create workspace |
| GET | /api/workspaces/:workspaceId | Workspace details |
| PATCH | /api/workspaces/:workspaceId | Rename workspace |
| GET | /api/workspaces/:workspaceId/members | List members |

### Invitation Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/workspaces/:workspaceId/invitations | Create invitation |
| GET | /api/workspaces/:workspaceId/invitations | List invitations |
| POST | /api/workspaces/invitations/accept | Accept invitation |
| DELETE | /api/workspaces/:workspaceId/invitations/:invitationId | Revoke invitation |

### Member Management Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| PATCH | /api/workspaces/:workspaceId/members/:memberId | Update role |
| DELETE | /api/workspaces/:workspaceId/members/:memberId | Remove member |

Protected endpoints require a valid authenticated
session and appropriate workspace permissions.

State-changing requests also require a trusted origin.

## Testing

### Automated Test Suite

```bash
npm test
```

Current test inventory:

| Category | Tests |
| --- | ---: |
| API foundation | 4 |
| Authentication | 20 |
| Workspace permissions | 35 |
| Workspace integration | 30 |
| Total | 89 |

### Test Results

- 59 foundation, authentication and permission tests
  were verified through terminal output.
- All 30 database integration tests were reported
  passed by the developer.
- Frontend and backend production builds passed.
- The latest npm audit reported zero vulnerabilities.

The integration test terminal summary should be
retained with the final submission evidence.

### Permission Tests

```bash
npm run test -w server -- src/workspaces/permissions.test.ts
```

### Database Integration Tests

Create a separate PostgreSQL database named:

    elev8grid_test

Use the existing Prisma migrations to initialize it.

Windows CMD configuration:

```cmd
set "TEST_DATABASE_URL=YOUR_POOLED_TEST_URL"
set "TEST_DIRECT_URL=YOUR_DIRECT_TEST_URL"
```

Verify both database names before migration:

```cmd
node -e "for(const k of ['TEST_DATABASE_URL','TEST_DIRECT_URL']){const u=new URL(process.env[k]);console.log(k,u.pathname)}"
```

Both paths must be /elev8grid_test.

Apply migrations:

```cmd
set "DATABASE_URL=%TEST_DATABASE_URL%"
set "DIRECT_URL=%TEST_DIRECT_URL%"
npm run db:deploy
set DATABASE_URL=
set DIRECT_URL=
```

Run integration tests:

```bash
npm run test -w server -- src/workspaces/workspace.integration.test.ts
```

Run the full suite:

```bash
npm test
```

Integration tests are skipped when test database
credentials are missing.

Skipped tests must not be counted as passed.

The integration suite creates temporary test users,
workspaces and invitations and attempts to remove
its own records during cleanup.

Do not use production database credentials.

Clear temporary credentials after testing:

```cmd
set TEST_DATABASE_URL=
set TEST_DIRECT_URL=
set DATABASE_URL=
set DIRECT_URL=
```

### Security Test Coverage

- Unauthenticated access
- Cross-workspace isolation
- Role-based permissions
- Unauthorized workspace updates
- Invitation token hashing
- Invitation token exposure
- Email-restricted invitations
- Expired invitations
- Revoked invitations
- Single-use invitation enforcement
- Concurrent invitation acceptance
- Unauthorized privilege escalation
- Owner protection
- Existing-session permission enforcement
- Membership access revocation
- Trusted-origin validation

### Database Connectivity Test

```bash
npm run test:db
```

### TypeScript Verification

```bash
npm run typecheck -w server
```

### Production Build

```bash
npm run build
```

### Dependency Audit

```bash
npm audit
```

## Security Design

Elev8Grid follows these security principles:

1. Never store plaintext passwords.
2. Validate authentication on protected routes.
3. Enforce workspace permissions on the server.
4. Never trust frontend role restrictions alone.
5. Hash invitation tokens before database storage.
6. Protect Owner membership.
7. Prevent unauthorized privilege escalation.
8. Recheck database membership for protected requests.
9. Use database transactions for sensitive changes.
10. Keep credentials outside version control.

## Current Limitations

- The board currently displays local sample tasks.
- Persistent board and task CRUD is not implemented.
- Real-time synchronization is not implemented.
- Presence and editing indicators are pending.
- Offline operation handling is pending.
- Collaborative conflict resolution is pending.
- Socket-level authorization and revocation are pending.
- Activity history and undo are pending.
- Email invitation delivery is not implemented.
- Email verification and password recovery are pending.
- Logout clears the browser cookie but does not revoke
  an independently copied JWT before expiration.
- Authentication rate limiting is currently in memory.
- Production HTTPS and proxy configuration are pending.
- Frontend membership changes are not pushed in real time.
- Modal accessibility requires further improvement.
- Prisma dependency overrides require compatibility
  verification during future upgrades.
- Full end-to-end and load testing are pending.

## Development Roadmap

| Stage | Module | Status |
| --- | --- | --- |
| 01 | Application foundation | Completed |
| 02 | Database architecture | Completed |
| 03 | Authentication | Completed |
| 04 | Workspace and role management | Completed |
| 05 | Board, list and card CRUD | Next |
| 06 | Advanced card features | Pending |
| 07 | Drag-and-drop ordering | Pending |
| 08 | Real-time synchronization | Pending |
| 09 | Concurrent operation handling | Pending |
| 10 | Offline synchronization | Pending |
| 11 | Security and access revocation | Pending |
| 12 | Activity history and undo | Pending |
| 13 | Search, filters and notifications | Pending |
| 14 | Automated and load testing | Pending |
| 15 | Documentation and deployment | Pending |

## AI Assistance

AI tools have been used for architecture planning,
code generation, debugging, test development and
documentation.

See AI_USAGE.md for details.

## Developer

Prabhat Jaiswal

B.Tech - Computer Science and Engineering

GitHub: https://github.com/devprabhatjaiswal

Repository:
https://github.com/devprabhatjaiswal/Elev8Grid

## Assignment

Elevexa AI - Full Stack Developer Recruitment

Elev8Grid is an independent implementation developed
for the recruitment assignment.

## Consolidated deadline build (unverified)

The board overview now uses database boards and lists/cards, with archive/restore, card drag/drop, comments, checklist, assignees, labels, search, activity and limited undo. The operation endpoint uses board revisions and persisted operation IDs. The state endpoint is polled once per second; this is not WebSocket collaboration. Pending task operations are stored locally and can be retried manually. No schema migration is needed beyond the existing initial migration.

Run `npm ci`, `npm run db:generate`, `npm run typecheck -w server`, `npm test`, `npm run build`, `npm audit`, then `npm run dev`. Use two browser profiles to test shared workspace access, concurrent edits, offline retry, and revocation. Do not count skipped tests as passes. Production deployment needs HTTPS and a same-origin reverse proxy for `/api`, with APP_ORIGIN set to the public origin. No deployment or load test has been verified.

Limitations: no presence/editing indicators, no socket transport, no full offline queue, no automatic merge, no full per-card undo/history UI, no list drag/drop, no complete filter set, no 50-user verified load test. Board-level CRUD is not included in operation history. Polling latency depends on database and network. Browser prompts and native drag/drop are basic and mobile/accessibility support is limited. Existing board state can remain visible during network loss. This is a candidate build, not a completed assignment certification.
