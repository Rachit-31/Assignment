# Support Ticket Management System — Server

Backend API built with **Node.js + Express.js** (CommonJS) and **PostgreSQL** (`node-postgres` / `pg`).

## Structure

```
Server/
├── src/
│   ├── app.js                 # Express app: middleware, routes, 404 + error handler
│   ├── server.js              # Entry point: DB check, listen, graceful shutdown
│   ├── config/
│   │   ├── db.js              # PostgreSQL Pool (pg)
│   │   └── env.js*            # (env is read via dotenv in app/server)
│   ├── routes/                # Route definitions (REST); index.js aggregates
│   ├── controllers/           # HTTP layer: parse req, call services, send res
│   ├── services/              # Business logic, transactions, emits domain events
│   ├── repositories/          # Data access (SQL) — one per table/aggregate
│   ├── models/ → repositories # (we use raw SQL repositories, no ORM)
│   ├── middleware/            # auth (JWT), role checks, validation, errorHandler, notFound
│   ├── validators/            # Zod schemas for input validation
│   ├── events/                # eventBus (EventEmitter), eventNames, listeners/
│   ├── utils/                 # ApiError, helpers
│   └── db/
│       ├── migrations/        # *.sql schema migrations (001_init.sql …)
│       └── seeds/             # seed data
├── tests/                     # Jest + Supertest
├── .env.example
├── package.json
└── README.md
```

> `*` `config/env.js` is not created; environment variables are loaded with `dotenv` in `app.js`/`server.js`.

## Layering

`routes → controllers → services → repositories → pg Pool`

- **routes**: map HTTP paths to controllers + apply `auth`/`role`/`validate` middleware.
- **controllers**: thin; no SQL, no business rules.
- **services**: business logic; orchestrate repositories; wrap multi-step work in transactions; emit events.
- **repositories**: parameterized SQL only.
- **events**: services `eventBus.emit(EVENTS.X, payload)`; listeners (activity log, notifications) are registered on startup.

## Event-driven workflow

Events (`src/events/eventNames.js`): `ticket.created`, `ticket.updated`, `ticket.status_changed`, `comment.added`, `ticket.resolved`.
Default action: append to `activity_log`. Listeners live in `src/events/listeners/`.

## Setup

```bash
npm install
cp .env.example .env        # then fill in DATABASE_URL / JWT_SECRET
# create DB + apply schema:
#   createdb support_ticket_db
#   psql "$DATABASE_URL" -f src/db/migrations/001_init.sql
npm run dev                 # nodemon
# or: npm start
```

Health check: `GET /api/health`. API base: `/api`.

## Scripts

- `npm start` — run
- `npm run dev` — run with nodemon
- `npm test` — Jest + Supertest

## Environment

See `.env.example`. Required: `DATABASE_URL` (or `PG*` vars), `JWT_SECRET`. Optional: `PORT`, `CORS_ORIGIN`, `JWT_EXPIRES_IN`, `NODE_ENV`, `PGSSLMODE`, `PG_POOL_MAX`.

## Dependencies

Runtime: `express`, `pg`, `dotenv`, `jsonwebtoken`, `bcryptjs`, `cors`, `helmet`, `morgan`, `express-rate-limit`, `zod`.
Dev: `nodemon`, `jest`, `supertest`.
