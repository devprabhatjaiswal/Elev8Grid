# Elev8Grid — Step 01
Plan. Collaborate. Elevate.

A foundation for an original collaborative task board. Requires Node.js 22+ and npm.

## Run locally
From the project root: `npm install`, then `npm run dev`. Open http://localhost:5173. API health: http://localhost:4000/api/health.

## Checks
Run `npm test` and `npm run build`. Commit the generated package-lock.json. The preview uses static sample cards; it does not persist data or synchronize users yet. The API status polls the health endpoint; it does not represent WebSocket connectivity. The sample board supports local text search, priority and assignee filters and read-only task details.

## Planned architecture
React client → Express API / Socket.IO → transactional mutation service → PostgreSQL. IndexedDB will hold offline operations. Server-authoritative revisions and operation IDs are planned; no hosted sync engine.

## Commit
`git init`, `git add .`, `git commit -m "chore: initialize Elev8Grid project"`.

## Verification status
Dependencies have not been installed and builds/tests have not been executed in the generation environment. Verify locally before committing.
