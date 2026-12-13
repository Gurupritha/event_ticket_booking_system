# Stub: Event Ticket Booking System

A full-stack app to browse, search and book event tickets, with admin tools to manage events.

- **Backend:** Node.js, Express, SQLite (better-sqlite3), JWT, Jest and Supertest
- **Frontend:** React, Vite, Tailwind CSS, Vitest and Testing Library

## Setup
Requires Node.js 22 or newer.

```bash
# Terminal 1: API on http://localhost:5000
cd backend
npm install
cp .env.example .env   # set JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm start

# Terminal 2: web app on http://localhost:5173
cd frontend
npm install
npm run dev
```

On first start the API creates the admin account from `.env` and four sample events.
Public registration only creates normal users.

## Tests
```bash
cd backend && npm test
cd frontend && npm test
```
Latest results are in [TEST_REPORT.md](TEST_REPORT.md).

## API
All event and booking endpoints need `Authorization: Bearer <token>`.

| Method and path | Access | Body or query |
|---|---|---|
| POST `/api/auth/register` | public | `name, email, password` |
| POST `/api/auth/login` | public | `email, password` |
| GET `/api/events` | user | upcoming events |
| GET `/api/events/search` | user | `name, venue, category, from, to, minPrice, maxPrice` |
| POST `/api/events`, PUT `/api/events/:id` | admin | `code, name, venue, category, startsAt, price, seatsAvailable` |
| DELETE `/api/events/:id` | admin | |
| POST `/api/events/:id/add-seats` | admin | `seats` |
| POST `/api/events/:id/book` | user | `tickets` |
| GET `/api/bookings/me` | user | |
| POST `/api/bookings/:id/cancel` | booking owner | |

## Design decisions
- Money is stored as integer paise, so totals have no floating-point errors.
- Booking and cancellation run in database transactions, so seats cannot be oversold.
- Deleting an event is a soft delete, so booking history survives. Events with confirmed bookings cannot be deleted.
- The database and clock are injected into the app, so time-based rules are testable.

## Screenshots
![Login](screenshots/1-login.png)
![Events](screenshots/2-events.png)
![My bookings](screenshots/3-my-bookings.png)
![Admin](screenshots/4-admin.png)
![Mobile](screenshots/5-mobile.png)

## My AI Usage
**Tools:** Claude (Anthropic). Add any other tool you used, including for earlier drafts.

**How it was used:** Claude wrote the backend, frontend, tests, commits and this README from the
assessment brief, after reviewing an earlier draft that did not match the required API.

**About the commit history:** the history was produced by Claude in one session. The backend was
developed test-first, but a commit script failed, so the red and green steps were replayed and
committed afterwards. Each `test:` commit in that replay was run and failed, and each following
`feat:` commit passed.

**My reflection:** _Write this yourself: what you reviewed, changed and learned._
