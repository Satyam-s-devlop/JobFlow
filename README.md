# JobFlow

Local URL after startup — http://127.0.0.1:4100

## Run locally

Use Node.js 22.12+ (Node 24 LTS recommended), npm and a running MongoDB database.
Open a terminal in the extracted folder containing package.json. These macOS/Linux
commands install this project's packages and generate a private local configuration.
Run the configuration step once per project. It refuses to overwrite an existing .env.

~~~sh
npm install
node -e "const fs=require('node:fs');fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace('JWT_SECRET=', 'JWT_SECRET='+require('node:crypto').randomBytes(48).toString('hex')),{flag:'wx'})"
npm run dev
~~~

The default URI uses local MongoDB on port 27017. For a different server edit
MONGODB_URI in .env before startup and include a dedicated database name.
Use an empty development database. Keep .env private. The app binds to loopback.
Open the printed URL and choose **New here? Create an account**. Use a test email
and a unique password of at least eight characters. Ctrl+C stops the app.

If MongoDB is unreachable, check the URI and database service. If the port is
busy, set PORT in .env to another free port. Vite development updates also use
PORT + 10000. Restart after backend or environment changes.

## Test and build

- Run `npm test` for the Node test suite. These tests require only Node.
  Route tests use simulated collections and user identities. They do not exercise
  Express middleware, JWT verification, browser rendering or a live MongoDB instance.
- Stop the dev server, run `npm run build`, then `npm start` to serve dist locally.
- React calls the Express 5 REST API on the same origin. Account passwords are
  salted and hashed using Node scrypt. An eight-hour JWT is stored in an
  HTTP-only cookie. API writes include the custom X-App header set by src/shared.jsx.
  Sign-out clears the browser cookie. There is no server-side token revocation.
- Designed for local portfolio demonstrations. No email verification, password
  recovery or production infrastructure is included.

## Manual checks

1. Register and add an application with company, role, date, stage and notes.
2. Open View / edit, change Applied to Interview and save. Check both counters.
3. Search by role, filter by stage and refresh to confirm persistence.
4. Sign out. Register a second account and verify the first account's rows are absent.
5. Sign back into the first account, open the application and confirm deletion.

## API

POST /api/register (name, email, password), POST /api/login (email, password),
GET /api/me and POST /api/logout handle sessions.
GET and POST /api/jobs list and create applications. PUT and DELETE /api/jobs/:id
replace and remove a user's own entry. Example JSON for a write:

~~~json
{"company":"Example","role":"Developer","date":"2026-12-19","status":"Applied","notes":"Follow up next week"}
~~~

Stages are Applied, Screening, Interview, Offer and Rejected.
The frontend uses React and plain CSS. The MongoDB collections are users and jobs.
