
# Elev8Grid - AI Usage Disclosure

Developer: Prabhat Jaiswal
Assignment: Real-Time Collaborative Task Board
AI Tool: ChatGPT

## Purpose

AI assistance is being used during development as permitted
by the recruitment assignment.

This document records the actual assistance received,
development issues, suggested solutions and local verification.

## Step 01 - Project Initialization

### AI Assistance

ChatGPT assisted with:

- Initial project architecture and folder structure.
- React and Express project scaffolding.
- TypeScript configuration.
- Task board interface and reusable components.
- Search and filter functionality.
- Read-only task detail dialog.
- API health monitoring.
- Automated API smoke tests.
- Project documentation.

The project name Elev8Grid was selected by the developer.
ChatGPT applied the selected branding throughout the project.

### Developer Contributions

- Selected the project name.
- Configured the local development environment.
- Installed project dependencies.
- Executed automated tests and production builds.
- Performed manual interface testing.
- Created the GitHub repository.
- Committed and pushed the initial project.

### Verification

- Two automated API tests passed.
- Frontend and backend builds passed.
- Manual interface checks were performed.

## Step 02 - Database Design and Configuration

### AI Assistance

ChatGPT assisted with:

- PostgreSQL and Prisma architecture.
- Relational database schema design.
- Database relationships and indexes.
- Environment variable configuration.
- Database migration instructions.
- Demo seed script.
- Database integration test script.
- Database connection utility.
- Database health endpoint.
- Automated database health API tests.
- TypeScript configuration troubleshooting.
- Dependency vulnerability troubleshooting.
- Documentation updates.

### Developer Contributions

- Selected Neon as the PostgreSQL hosting provider.
- Configured the Neon database.
- Configured local database connection credentials.
- Installed Prisma and supporting dependencies.
- Applied the database migration.
- Executed database seeding.
- Executed database integration tests.
- Applied and tested suggested configuration changes.
- Verified the application locally.

## AI-Assisted Debugging

### Issue 1 - Dependency Vulnerabilities

The initial Prisma dependency tree produced four high-severity
npm audit findings.

ChatGPT suggested dependency overrides for deepmerge-ts
and effect.

The initial installation did not apply the overrides correctly.
The lockfile and installed dependencies were regenerated.

Result: npm audit reported zero vulnerabilities.

The major-version dependency override remains a compatibility
risk and requires further testing.

### Issue 2 - TypeScript Root Directory

The TypeScript configuration included Prisma scripts outside
the configured source root directory.

ChatGPT suggested separating development type checking from
production compilation using tsconfig.build.json.

Result: TypeScript checking and production builds passed.

### Issue 3 - Prisma Seed Transaction

The initial seed script encountered a P2028 transaction error.

ChatGPT suggested increasing the transaction timeout.

Result: Database seeding subsequently completed successfully.
The precise underlying cause was not independently established.

### Issue 4 - Prisma Studio Startup

Prisma Studio encountered a Windows spawn EPERM error.

ChatGPT suggested launching Prisma Studio without automatic
browser opening:

    npx prisma studio --browser none

Result: Prisma Studio started successfully.

## Verification of AI-Generated Code

The developer executed the following checks locally:

- npm test
- npm run build
- npm run typecheck -w server
- npm run test:db
- npm audit
- Prisma schema validation
- Prisma Client generation
- Database migration
- Database seeding

Latest automated API test result: 4 of 4 passed.

AI-generated suggestions are not considered verified until
they have been reviewed and tested.

## Originality and Development Approach

The project is being developed incrementally using general-purpose
frameworks and libraries.

The current implementation was not intentionally copied or
forked from an existing task board application.

No ready-made synchronization engine has been introduced.

## Developer Responsibility

The developer is responsible for understanding, reviewing,
testing and explaining the submitted implementation.

Further AI assistance, mistakes, fixes and independently
implemented changes will be recorded as development continues.
