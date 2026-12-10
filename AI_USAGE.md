
# AI Usage Disclosure

## Project

Elev8Grid - Real-Time Collaborative Task Board

Developer: Prabhat Jaiswal

Assignment: Elevexa AI Full Stack Developer Recruitment

## AI Tools Used

- ChatGPT

AI assistance has been used during project planning,
implementation, debugging, testing and documentation.

This disclosure is maintained throughout development
to accurately describe the involvement of AI tools.

## Scope of AI Assistance

AI has assisted with:

- Application architecture
- Technology stack selection
- Development roadmap
- Project structure
- Backend implementation
- Frontend implementation
- Database schema design
- Authentication implementation
- Authorization logic
- Invitation security
- Transaction design
- Automated test generation
- Debugging
- Documentation
- Git command guidance

AI-generated code has been provided as complete
files and implementation instructions.

The developer integrates the code into the local
project, configures services, executes commands,
performs testing and manages the Git repository.

## Step 01 - Application Foundation

AI assistance included:

- Project architecture recommendations
- Monorepo structure
- Initial React interface
- Express API foundation
- Sample task board
- API health monitoring
- Initial automated tests
- README documentation

Developer activities included:

- Installing dependencies
- Running the application locally
- Testing the dashboard
- Running automated tests
- Resolving dependency warnings
- Creating and pushing the initial Git commit

## Step 02 - Database Architecture

AI assistance included:

- PostgreSQL and Prisma architecture
- Database schema generation
- Relationship and index design
- Database connection configuration
- Seed script generation
- Database health endpoint
- Database verification script
- TypeScript build configuration
- Dependency troubleshooting

Developer activities included:

- Creating the Neon database
- Configuring private database credentials
- Applying Prisma migrations
- Running database validation
- Running the seed script
- Testing database connectivity
- Verifying builds
- Creating and pushing the database commit

## Step 03 - Authentication

AI assistance included:

- Authentication architecture
- bcrypt password hashing
- JWT authentication
- Session cookie configuration
- Authentication middleware
- Trusted-origin validation
- Rate limiting
- Zod validation
- Login and registration interfaces
- Authentication context
- Authentication test generation

Developer activities included:

- Installing authentication dependencies
- Configuring environment variables
- Integrating backend and frontend files
- Running authentication API tests
- Testing registration and login
- Testing logout and session restoration
- Running automated tests
- Reviewing staged files
- Committing authentication changes

## Step 04 - Workspace and Role Management

### Backend Assistance

AI generated or assisted with:

- Workspace routes
- Workspace membership middleware
- Role-based permission matrix
- Member management restrictions
- Secure invitation routes
- Invitation token hashing
- Invitation expiration handling
- Invitation acceptance logic
- Transaction handling
- Membership update operations
- Membership removal operations

### Frontend Assistance

AI generated or assisted with:

- Workspace API client
- Workspace context
- Workspace switching
- Workspace creation dialog
- Invitation generation interface
- Invitation acceptance interface
- Team member management interface
- Workspace settings
- Role-aware interface controls
- Responsive styling
- Dashboard integration

### Testing Assistance

AI generated:

- 35 workspace permission unit tests
- 30 workspace database integration tests
- Manual security testing instructions
- Test database configuration instructions
- Concurrent invitation acceptance tests
- Membership revocation tests

The integration test suite was designed to use
a separate database named elev8grid_test.

### Developer Activities

The developer:

- Created the workspace implementation files
- Integrated the workspace frontend
- Tested workspace creation and switching
- Tested role restrictions
- Tested invitation creation and acceptance
- Tested member role changes and removal
- Created the separate Neon test database
- Executed automated tests
- Verified TypeScript compilation
- Verified production builds
- Executed dependency audits
- Reviewed Git status

## AI-Generated Issues and Corrections

### 1. Dependency Compatibility

Initial project dependencies produced npm audit
warnings involving the Vitest dependency tree.

AI suggested updating Vitest.

Vitest 5.1.2 was installed and subsequent tests
and dependency audits passed.

### 2. Prisma Dependency Warnings

Prisma dependencies produced security warnings
involving deepmerge-ts and effect.

AI suggested dependency overrides.

The developer reinstalled the dependency tree
and verified Prisma generation and builds.

These overrides remain a compatibility risk
that requires verification during upgrades.

### 3. Seed Transaction Timeout

The initial database seed failed with P2028.

AI suggested increasing the transaction timeout.

The subsequent seed execution passed.

The precise original failure mechanism was not
independently established.

### 4. Authentication Endpoint Configuration

An authentication endpoint initially returned 404.

AI assisted with checking router configuration
and restarting the development server.

The endpoint subsequently returned the expected
authentication response.

### 5. Workspace Router Configuration

Invitation endpoints initially returned 404.

AI assisted with checking imports and mounting
the workspace invitation and member routers.

The endpoints subsequently responded.

### 6. Windows Prisma Generation Error

Prisma generation encountered an EPERM error
during development.

AI suggested stopping the running development
server before regenerating Prisma Client.

The subsequent generation and build passed.

A Windows file lock was considered a likely
cause but was not independently proven.

### 7. Frontend Import Resolution

Workspace filenames did not initially match
their expected imports.

AI assisted with identifying the filename
and capitalization mismatches.

The filenames were corrected.

### 8. Incorrect TypeScript Property

AI-generated frontend code incorrectly referenced:

column.title

The existing data structure uses:

column.name

TypeScript detected the incorrect references.

Both references were corrected and the
production frontend build passed.

### 9. Integration Test File Detection

Vitest initially reported that no integration
test files were found.

AI provided the complete integration test file
again and explained how to save and verify it.

The developer subsequently reported completing
the integration test suite.

### 10. Integration Test Contract Assumptions

The generated integration tests assumed certain
API response fields and HTTP status codes.

These assumptions require verification against
the actual backend implementation.

The expired invitation test currently accepts
multiple expected client-error status codes.

The final API contract should be documented
and the assertion tightened where appropriate.

## Security Considerations

AI assistance included recommendations to:

- Hash user passwords
- Use HTTP-only session cookies
- Validate trusted origins
- Protect authenticated endpoints
- Enforce permissions on the backend
- Hash invitation tokens
- Protect workspace Owner membership
- Prevent unauthorized privilege escalation
- Use database transactions
- Isolate integration test data
- Keep credentials outside Git

A JWT secret appeared in shared terminal output
during authentication setup.

AI recommended generating a replacement secret.

Secret rotation should be verified locally.
No actual secret is included in this document.

## Verification Evidence

Directly reviewed terminal results:

- 4 API foundation tests passed
- 20 authentication tests passed
- 35 workspace permission tests passed
- Total directly reviewed tests: 59
- Frontend production build passed
- Backend production build passed
- Prisma Client generation passed
- Latest npm audit reported zero vulnerabilities

Developer-reported verification:

- 30 database integration tests passed
- Complete test suite: 89 passed
- No failed or skipped tests
- Workspace frontend manual tests passed
- Invitation and member security tests passed

The integration test terminal summary has not
been independently inspected by the AI assistant.

The developer should retain the complete test
output for the final assignment submission.

Passing tests do not establish that the entire
application is free of security defects.

## Implementation Ownership

The project is being developed incrementally
with substantial AI coding assistance.

AI has generated implementation code and tests,
while the developer performs local integration,
configuration, execution, testing and version
control activities.

The project is not presented as entirely
handwritten or developed without AI assistance.

## External Libraries

Elev8Grid uses standard development libraries,
including React, Express, Prisma, Vitest,
Supertest, bcryptjs, jsonwebtoken and Zod.

No existing task board application has been
intentionally forked or copied.

No ready-made collaborative synchronization
engine has been implemented.

Future real-time synchronization will require
application-specific operation handling,
authorization and conflict resolution.

## Current Limitations

AI-generated code requires continued review.

The following areas remain incomplete:

- Persistent board and task operations
- Real-time synchronization
- Concurrent board updates
- Offline operation queues
- Socket-level permission enforcement
- Activity history
- Undo operations
- Production deployment
- End-to-end testing
- Fifty-user load testing

## Developer Responsibility

The developer is responsible for:

- Understanding the implementation
- Reviewing generated code
- Protecting credentials
- Running tests
- Verifying security assumptions
- Correcting implementation defects
- Maintaining accurate documentation
- Explaining architecture during code review

This disclosure will be updated as additional
development stages are completed.

## Consolidated deadline batch

ChatGPT inspected the uploaded source archive and generated the task operation API, database-backed board UI, styling and documentation. The design uses polling and a single pending operation rather than the originally planned socket and IndexedDB architecture. Offline dependency installation failed because required packages were not cached. No new test results are claimed. Developer must review, run and debug the code before submission and disclose incomplete features.
