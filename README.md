# Sweety

A small blood glucose journal built with React, Node.js, Express and PostgreSQL. The interface follows Gym Grid's warm grey canvas, charcoal controls, Geist typography and rounded panels.

## Features

- Register, log in and log out. Passwords are hashed with bcrypt; sessions use HTTP-only cookies.
- Add, view, edit and delete your own readings, with four fixed daily slots.
- Clear validation for missing values, whole numbers from 40–600 mg/dl, duplicate slots, the daily limit and future dates.
- Daily, month-to-date and previous-month reports with highest, lowest, average (one decimal) and count.
- Daily readings listed by slot; friendly empty, loading and error states.
- Responsive layout, labelled inputs, keyboard focus indicators and reduced-motion support.

Only the required application features are included. No charts, Redis, background jobs, doctor roles, pagination or Docker setup.

## Prerequisites

- Node.js 22.12+ (Node 24 recommended) and npm.
- A running PostgreSQL 14+ database.

## Install and configure

```sh
npm install
```

Copy `.env.example` to `.env` in the repository root:

```sh
# macOS / Linux
cp .env.example .env
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

Create a database using psql (or pgAdmin):

```sh
psql -U postgres -c "CREATE DATABASE sweety;"
```

Update `DATABASE_URL` in `.env` to match your local PostgreSQL username, password, host and port. If needed, URL-encode special characters in your password. Then create the tables and seed demo data:

```sh
npm run db:setup
npm run db:seed
```

The seed adds sample readings in the current and previous month, relative to today's date in India. Re-running it does not overwrite existing readings or passwords.

Default demo login (local sample data only):

- Email: `demo@sweety.local`
- Password: `SweetyDemo123!`

Set `DEMO_EMAIL` and `DEMO_PASSWORD` before seeding if you want different demo credentials. Do not seed a publicly accessible production database with the defaults.

## Run locally

```sh
npm run dev
```

Open **http://localhost:5173**. The API runs on port 4000, and Vite proxies `/api` requests to it. Use `localhost` consistently; it must match `APP_ORIGIN`.

To run each service in separate terminals:

```sh
npm run dev:server
npm run dev:client
```

## Production build

```sh
npm run build
npm start
```

Express serves the built React frontend and API from the same origin. For a local preview set `APP_ORIGIN=http://localhost:4000` and keep `NODE_ENV=development`. For deployment set `NODE_ENV=production`, set `APP_ORIGIN` to the site's HTTPS origin and serve over HTTPS (production session cookies are secure). Restart the server after environment changes. Run the database setup separately before starting a new installation.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Required PostgreSQL connection string |
| `PORT` | API port, defaults to `4000` |
| `APP_ORIGIN` | Allowed browser origin; defaults to `http://localhost:5173` |
| `NODE_ENV` | `development` locally, `production` for HTTPS deployment |
| `DEMO_EMAIL` | Optional seed user email |
| `DEMO_PASSWORD` | Optional seed user password |

No frontend secrets or separate frontend environment file are needed.

## Code structure

```text
client/src/
  components/       Focused UI components: auth, shell, readings and reports
  lib/              Fetch helper and date formatting
  App.jsx           Session lifecycle and page selection
  styles.css        Shared design tokens and responsive styles
server/
  src/routes/       Authentication, readings and reports
  src/middleware/   Session authentication
  src/app.js        Express configuration and error handling
  src/db.js         PostgreSQL connection pool
  sql/schema.sql    Tables, constraints and indexes
  scripts/          Database setup and repeatable demo seed
shared/readings.js  Slot names, date rules and reading validation
```

Routes use parameterized SQL directly, keeping this small project easy to follow without an ORM or redundant service layers. The unique `(user_id, date, slot)` constraint prevents duplicate slots under concurrent requests; combined with the four allowed slots, it also enforces the daily maximum. The same index supports date lookups and report ranges. Reports aggregate inside PostgreSQL rather than transferring all historical readings to the browser.

## API

All paths below start with `/api`. Reading and report routes require a session cookie. Mutating requests must include an `Origin` header matching `APP_ORIGIN` (the browser does this automatically).

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | `{ name, email, password }`; creates an account and session |
| POST | `/auth/login` | `{ email, password }`; creates a session |
| GET | `/auth/me` | Current user's public profile |
| POST | `/auth/logout` | Deletes the session and clears its cookie |
| GET | `/readings?date=2026-10-15` | User's readings for one date |
| POST | `/readings` | Create `{ date, slot, value }` |
| PUT | `/readings/:id` | Replace the date, slot and value |
| DELETE | `/readings/:id` | Delete an owned reading |
| GET | `/reports?date=2026-10-15&type=daily` | Summary for the selected date |
| GET | `/reports?date=2026-10-15&type=mtd` | Summary for 1–15 October |
| GET | `/reports?date=2026-10-15&type=monthly` | Summary for 1–30 September |

Slot values: `morning`, `after_breakfast`, `after_lunch`, `after_dinner`. Send `value` as a JSON number. Errors return `{ message, fields? }` with an appropriate HTTP status.

## Verification

Automated tests and a test runner are intentionally omitted as requested. `npm run build` checks the frontend production build. For a manual walkthrough:

1. Seed the database, log in and inspect daily and monthly reports.
2. Add a reading, edit its value/date/slot, and delete it using the confirmation controls.
3. Try an empty value, a decimal, 39, 601, a future date and a duplicate slot. Each should display an error.
4. Fill all four slots; a fifth reading must be rejected.
5. Register a separate account and verify that its journal starts empty.
6. Select an empty day or period and inspect its empty state.
7. Log out, refresh and confirm that the private journal is inaccessible.

## Notes

- Despite the assignment's “MERN” label, PostgreSQL is the requested database; MongoDB is not used.
- All calendar rules use **Asia/Kolkata (IST)**. Dates are stored as PostgreSQL `DATE` and returned as `YYYY-MM-DD`, avoiding timezone conversion of calendar dates. Accepted dates start at 1 January 1900.
- Monthly means the **previous calendar month relative to the selected date**, including December when January is selected. Range endpoints are inclusive.
- Averages are rounded to one decimal; missing statistics display a dash, never an invented zero.
- Each account has seven-day, server-side sessions. Only a SHA-256 hash of each random session token is stored in PostgreSQL. Logout revokes that session. Passwords use bcrypt with cost 12 and a 72-byte maximum to avoid silent truncation.
- All reading queries include the authenticated user ID; the API never trusts an owner ID from the client.
- The form can move a reading to another past date or slot, subject to the same validation rules.
- With more time: add automated coverage for authorization, concurrent writes and month boundaries; versioned migrations; password recovery; configurable timezones; and deployment-specific monitoring. These are outside this implementation's scope.

