
# Elev8Grid

**Plan. Collaborate. Elevate.**

Elev8Grid is a real-time collaborative task board being developed
for the Full Stack Developer recruitment assignment at Elevexa AI.

The application aims to help teams organize tasks, manage projects
and collaborate on shared boards.

## Current Development Status

Step 02 - Database Design and Configuration.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL (Neon) |
| ORM | Prisma 6.19.0 |
| Testing | Vitest, Supertest |
| Version Control | Git and GitHub |

## Implemented Features

- Responsive task board interface.
- Workspace and board preview.
- Task cards and read-only task details.
- Search, priority and assignee filters.
- API health monitoring.
- PostgreSQL database integration.
- Relational database schema with 15 models.
- Database migrations and demo seeding.
- Database connectivity health endpoint.
- Automated API and database integration tests.
- JSON error handling.

## Prerequisites

- Node.js 22.12+ (supported Node.js release)
- npm
- Git
- PostgreSQL database or Neon account

Development has been verified using Node.js 24.20.0.

## Local Installation

Clone the repository:

    git clone https://github.com/devprabhatjaiswal/Elev8Grid.git
    cd Elev8Grid

Install dependencies:

    npm install

Create the environment file on Windows:

    copy server\.env.example server\.env

Configure the following variables in server/.env:

    DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"
    DIRECT_URL="YOUR_DIRECT_POSTGRESQL_CONNECTION_STRING"

Use the pooled connection for application queries and the direct
connection for database migrations.

Never commit actual database credentials.

## Database Setup

Generate the Prisma Client:

    npm run db:generate

Apply existing database migrations:

    npm run db:deploy

Insert demonstration records:

    npm run db:seed

Verify database operations:

    npm run test:db

Open Prisma Studio:

    npm run db:studio

If Windows prevents Prisma Studio from opening the browser:

    cd server
    npx prisma studio --browser none

Open http://localhost:5555 manually.

## Running the Application

From the project root:

    npm run dev

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend Health | http://localhost:4000/api/health |
| Database Health | http://localhost:4000/api/health/db |
| Prisma Studio | http://localhost:5555 |

## Database Models

1. User
2. Workspace
3. Membership
4. Invitation
5. Board
6. BoardList
7. Card
8. Assignment
9. Label
10. CardLabel
11. ChecklistItem
12. Comment
13. Activity
14. Operation
15. Notification

The schema provides the foundation for authentication, workspace
permissions, task management, activity history and future
real-time synchronization.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Application health |
| GET | /api/health/db | Database connectivity |

The database endpoint returns HTTP 200 when the database is
available and HTTP 503 when it is unavailable.

Unknown routes return HTTP 404 with a JSON error response.

## Testing

Run automated API tests:

    npm test

Run TypeScript checking:

    npm run typecheck -w server

Run database integration tests:

    npm run test:db

Create production builds:

    npm run build

Check dependency vulnerabilities:

    npm audit

## Verification Results

- Automated API tests: 4 of 4 passed.
- Database read/write and relationships: Passed.
- TypeScript checking: Passed.
- Frontend production build: Passed.
- Backend production build: Passed.
- Last recorded npm audit: 0 vulnerabilities.

These results were obtained during local development.

## Planned Architecture

React Client
    |
Express REST API / Socket.IO
    |
Transactional Mutation Service
    |
Prisma ORM
    |
PostgreSQL Database

IndexedDB will be used for offline operation storage.
Server-authoritative revisions and operation IDs will support
future concurrency and synchronization features.

No hosted synchronization engine is planned.

## Current Limitations

- The frontend currently displays static sample tasks.
- Authentication is not implemented yet.
- Database seed records do not provide login credentials.
- Workspace permissions are represented in the schema but are
  not yet enforced by application routes.
- Real-time collaboration is not implemented yet.
- Offline synchronization and conflict handling are pending.
- API health polling does not represent WebSocket connectivity.
- Dependency overrides for deepmerge-ts and effect require
  continued compatibility testing.
- Production deployment and load testing are pending.

## Development Documentation

- PROGRESS.md - Development milestones and verification.
- AI_USAGE.md - AI assistance and development disclosures.

## Developer

Prabhat Jaiswal

B.Tech - Computer Science and Engineering

GitHub: https://github.com/devprabhatjaiswal

## Project Status

Under active development.
