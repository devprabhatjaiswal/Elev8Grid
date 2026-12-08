
# AI Usage Disclosure

## Project

Elev8Grid — Real-Time Collaborative Task Board

Developer: Prabhat Jaiswal

## AI Tool Used

ChatGPT by OpenAI.

AI assistance is used for architecture planning,
code generation, debugging, testing and documentation.

## Step 01 — Application Initialization

AI assistance included:

- Initial project architecture and scaffold
- React dashboard implementation
- Express API foundation
- Task card and task details components
- Search and filtering implementation
- Health monitoring
- Automated smoke tests
- Development documentation

The developer selected the Elev8Grid name and branding,
configured the local environment, executed the tests
and committed the application to GitHub.

### Issues and Corrections

Initial Vitest dependencies had reported vulnerabilities.
The developer upgraded Vitest to version 5.1.2 and
verified the application through tests and builds.

## Step 02 — Database Integration

AI assistance included:

- Relational database schema design
- Prisma model generation
- Database configuration
- Migration instructions
- Seed script generation
- Database persistence checks
- Database health API
- TypeScript configuration
- Dependency troubleshooting

### Issues and Corrections

1. The initial Prisma schema was empty.
   The schema was populated and validated.

2. Prisma dependencies reported vulnerabilities.
   Dependency overrides were applied and tested.

3. TypeScript configuration required separate
   development and production build settings.

4. The seed transaction failed with Prisma error P2028.
   The transaction timeout was increased and the
   seed was successfully executed.

5. Prisma Studio encountered a Windows spawn error.
   Running Studio without automatic browser launch
   provided a working alternative.

The developer configured Neon PostgreSQL, executed
migrations, verified persistence and committed the changes.

## Step 03 — Authentication

AI assistance included:

- Authentication architecture planning
- bcrypt password hashing implementation
- JWT signing and verification
- HTTP-only cookie configuration
- Authentication middleware
- Registration, login, profile and logout endpoints
- Zod request validation
- Authentication rate limiting
- Trusted origin validation
- Login and registration interface
- Responsive CSS styling
- React authentication context
- Frontend API integration
- Dashboard authentication integration
- Automated authentication test generation
- Manual testing instructions
- Documentation updates

### Security Decisions

- Passwords are hashed rather than stored as plain text.
- Authentication tokens are stored in HTTP-only cookies.
- JWT verification restricts the signing algorithm.
- Session duration is one hour.
- State-changing authentication requests validate Origin.
- Authentication responses are not cached.
- Sensitive environment variables are excluded from Git.

### Issues and Corrections

1. Authentication profile endpoint initially returned 404.
   Application configuration was checked and the backend
   was restarted. The endpoint subsequently returned
   the expected 401 response.

2. A JWT secret appeared in shared terminal output.
   AI recommended rotating the secret and avoiding
   sharing authentication credentials.

3. Authentication tests were designed with mocked
   database operations to avoid modifying real data.

### Developer Verification

The developer performed manual authentication API tests,
frontend testing, automated test execution, TypeScript
checking, production builds and database verification.

The developer reported successful completion of these
checks. The final dependency audit reported zero
vulnerabilities.

### Remaining Limitations

- Mocked tests do not replace full integration tests.
- In-memory rate limiting is not distributed.
- Logout does not revoke independently copied JWTs.
- Production security configuration requires further work.
- Workspace permissions and real-time synchronization
  are not yet implemented.

## Responsible AI Usage

AI-generated code is reviewed and tested during
development.

No existing open-source task board has been forked
or copied as the application foundation.

No ready-made real-time synchronization engine has
been introduced.

AI-generated suggestions may contain errors and require
developer verification.

The developer is responsible for understanding the
implementation and explaining it during the technical
review.
