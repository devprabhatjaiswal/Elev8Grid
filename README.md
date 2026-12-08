
# Elev8Grid

**Plan. Collaborate. Elevate.**

A real-time collaborative task board being developed for
the Elevexa AI Full Stack Developer recruitment assignment.

Developed by Prabhat Jaiswal.

## Project Status

Step 03 — User Authentication completed.

## Technology Stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL (Neon)
- ORM: Prisma
- Authentication: JWT, bcryptjs, HTTP-only cookies
- Validation: Zod
- Testing: Vitest, Supertest
- Version Control: Git and GitHub

## Implemented Features

### Application Foundation

- Responsive task board interface
- Workspace sidebar
- Task search and filters
- Task details dialog
- Application health monitoring

### Database

- PostgreSQL database integration
- 15 relational database models
- Prisma migrations
- Demo database seeding
- Database health monitoring
- Database persistence verification

### Authentication

- User registration
- Email and password login
- Secure password hashing using bcrypt
- JWT-based authentication
- HTTP-only session cookies
- One-hour session expiration
- Protected user profile endpoint
- Duplicate email prevention
- Input validation
- Authentication rate limiting
- Trusted origin validation
- Login and registration interface
- Password visibility toggle
- Session restoration on page refresh
- Logout functionality

## Project Structure

    Elev8Grid/
    ├── client/
    │   └── src/
    │       ├── auth/
    │       ├── components/
    │       ├── main.tsx
    │       └── style.css
    ├── server/
    │   ├── prisma/
    │   │   ├── migrations/
    │   │   ├── schema.prisma
    │   │   ├── seed.ts
    │   │   └── check.ts
    │   ├── src/
    │   │   ├── auth/
    │   │   ├── app.ts
    │   │   ├── db.ts
    │   │   └── index.ts
    │   └── .env.example
    ├── README.md
    ├── PROGRESS.md
    ├── AI_USAGE.md
    └── package.json

## Prerequisites

- Node.js 22.12+ on a supported release
- npm
- PostgreSQL or Neon database
- Git

Development environment: Node.js 24.

## Installation

    git clone https://github.com/devprabhatjaiswal/Elev8Grid.git
    cd Elev8Grid
    npm install

## Environment Configuration

Copy server/.env.example to server/.env.

Configure the following variables:

    DATABASE_URL="YOUR_POOLED_DATABASE_URL"
    DIRECT_URL="YOUR_DIRECT_DATABASE_URL"
    JWT_SECRET="YOUR_SECURE_RANDOM_SECRET"
    JWT_EXPIRES_IN="1h"
    NODE_ENV="development"
    APP_ORIGIN="http://localhost:5173"

Generate a secure JWT secret:

    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

Never commit real environment credentials.

The current authentication implementation uses a fixed
one-hour session duration.

## Database Setup

    npm run db:generate
    npm run db:deploy
    npm run db:seed
    npm run test:db

The seed creates demonstration board data but does not
create usable login credentials.

Register an account through the application.

## Run Locally

    npm run dev

Frontend:

http://localhost:5173

Backend:

http://localhost:4000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Application health |
| GET | /api/health/db | Database health |
| POST | /api/auth/register | Register account |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Authenticated profile |
| POST | /api/auth/logout | Logout |

Authentication uses HTTP-only cookies.

State-changing authentication requests require a
trusted Origin header.

## Testing

    npm test
    npm run typecheck -w server
    npm run build
    npm run test:db
    npm audit

### Step 03 Verification Results

- 4 existing API tests passed.
- 20 authentication tests reported passed.
- 11 manual backend checks passed.
- 17 manual frontend checks passed.
- Database persistence check passed.
- TypeScript checking and production build passed.
- Dependency audit reported zero vulnerabilities.

Authentication unit and API tests use a mocked database.
Manual authentication tests use the development database.

## Architecture

Current architecture:

    React Client
         |
    Express REST API
         |
    Authentication Middleware
         |
    Prisma ORM
         |
    PostgreSQL Database

Planned architecture:

    React Client
         |
    REST API + Socket.IO
         |
    Permission and Mutation Services
         |
    Transactional PostgreSQL Storage

IndexedDB will be used for offline operations.

Real-time synchronization will be implemented without
a ready-made synchronization engine.

## Current Limitations

- Board data displayed in the UI is still a local preview.
- Workspace permissions are not implemented yet.
- Real-time collaboration is not implemented yet.
- Offline synchronization is not implemented yet.
- Logout clears the browser cookie but does not revoke
  independently copied JWTs.
- Rate limiting uses in-memory storage.
- Automatic session expiry handling in an open dashboard
  is pending.
- Production HTTPS and proxy configuration are pending.
- Email verification and password recovery are not implemented.

Prisma dependency overrides for deepmerge-ts and effect
were introduced to address reported vulnerabilities.
Compatibility must continue to be verified.

## Development Roadmap

1. Application initialization
2. PostgreSQL database integration
3. User authentication
4. Workspace and role management
5. Board, list and card management
6. Advanced card features
7. Drag and drop
8. Real-time collaboration
9. Concurrency control
10. Offline synchronization
11. Security and access revocation
12. Activity history and undo
13. Search, filters and notifications
14. Automated and load testing
15. Deployment and documentation

## AI Usage

AI assistance is disclosed in AI_USAGE.md.

## Developer

Prabhat Jaiswal
B.Tech Computer Science and Engineering

GitHub:
https://github.com/devprabhatjaiswal/Elev8Grid
