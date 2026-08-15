# Task Manager API

Express + PostgreSQL REST API for an internal task/management dashboard:
Tasks, Users, Comments, a Dashboard summary, and an external directory
integration. Built in layers (`routes → controllers → repositories → core`)
so the same pieces can be reused directly in future internal apps.

## Stack

- Node.js + Express
- PostgreSQL via `pg` (no ORM, parameterized SQL)
- express-validator for request validation
- helmet, cors, morgan for standard API hygiene
- Node's built-in `fetch` (Node 18+) for the external API integration

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**

   Copy `.env.example` to `.env` and set `DATABASE_URL`:
   ```bash
   cp .env.example .env
   ```
   ```
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/task_manager
   DB_SSL=false
   PORT=3000
   NODE_ENV=development
   ```
   Create the database first (in `psql`): `CREATE DATABASE task_manager;`

3. **Apply the schema**
   ```bash
   npm run migrate
   ```
   Safe to re-run at any time — it's idempotent, and also migrates any
   older installs from the earlier `todo/in_review/done` status naming to
   the current `pending/in_progress/completed/blocked`.

4. **(Optional) Seed sample data**
   ```bash
   npm run seed
   ```

5. **Run the server**
   ```bash
   npm start        # production
   npm run dev       # auto-restarts on file changes
   ```
   Server defaults to `http://localhost:3000`. Health check: `GET /health`.

## Database schema

**users**: `id, name, email (unique), role (admin|manager|member), created_at`

**tasks**: `id, title, description, status (pending|in_progress|completed|blocked), priority (low|medium|high|urgent), assigned_to → users.id, due_date, created_at, updated_at (auto-updated via trigger)`

**comments**: `id, task_id → tasks.id (cascade delete), user_id → users.id (cascade delete), comment, created_at`

Relationships:
- A task optionally belongs to one assignee (`users.id`); deleting a user sets their tasks' `assigned_to` to `NULL` rather than deleting the tasks.
- A comment belongs to exactly one task and one author; deleting a task or user cascades and removes their comments.

## API reference

All responses use the same envelope:
```json
{ "success": true, "message": "...", "data": ..., "meta": { "pagination": { ... } } }
```
Errors:
```json
{ "success": false, "message": "...", "errors": [ { "field": "title", "message": "title is required" } ] }
```

### Tasks
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/tasks` | filters: `status`, `priority`, `assignee`; search: `search`; pagination: `page`, `limit`; sorting: `sortBy`, `sortOrder` |
| GET | `/api/tasks/:id` | |
| POST | `/api/tasks` | body: `title` (required), `description`, `status`, `priority`, `assigned_to`, `due_date` |
| PUT | `/api/tasks/:id` | any subset of the above fields (also used by the Kanban board to update just `status`) |
| DELETE | `/api/tasks/:id` | |
| GET | `/api/tasks/:id/comments` | paginated |
| POST | `/api/tasks/:id/comments` | body: `user_id`, `comment` |

Examples:
```
GET /api/tasks?status=in_progress
GET /api/tasks?priority=high
GET /api/tasks?assignee=12
GET /api/tasks?search=shopify
GET /api/tasks?page=1&limit=20
GET /api/tasks?status=pending&priority=urgent&sortBy=due_date&sortOrder=asc
```

Valid `status` values: `pending`, `in_progress`, `completed`, `blocked`.
Valid `priority` values: `low`, `medium`, `high`, `urgent`.

### Users
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/users` | filters: `role`; search: `search`; pagination |
| GET | `/api/users/:id` | |
| POST | `/api/users` | body: `name`, `email` (required, unique), `role` |
| PUT | `/api/users/:id` | |
| DELETE | `/api/users/:id` | |

### Comments
| Method | Endpoint | Notes |
|---|---|---|
| DELETE | `/api/comments/:id` | |

### Dashboard
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/dashboard?userId=3` | `userId` is optional; simulates "current user" (see Assumptions) |

Response `data.totals`: `totalTasks, pendingTasks, inProgressTasks, completedTasks, blockedTasks, overdueTasks, unassignedTasks, assignedToCurrentUser, totalUsers`, plus `tasksByStatus`, `tasksByPriority`, `tasksPerAssignee`, `recentTasks`.

### External directory integration
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/external/users` | Fetches from a public directory API (JSONPlaceholder), no key required |

Demonstrates a real external API call from the backend: a 5s timeout via
`AbortController`, error mapping for network failures/timeouts/non-2xx
responses, and a 429 rate-limit path. See `src/services/externalDirectoryService.js` —
swap `BASE_URL` and the mapping function to point this at a real internal
directory/HR system without touching the controller or route.

## HTTP status codes used

- `200` OK, `201` Created
- `400` validation failure / bad reference (e.g. `assigned_to` doesn't exist)
- `404` resource not found
- `409` conflict (e.g. duplicate email)
- `500` unhandled server error (including external API failures)

## Reusable architecture

```
src/
  core/            <- framework-agnostic, copy as-is into any new app
    ApiError.js         standard error class with status-code factories
    ApiResponse.js      standard success envelope
    asyncHandler.js     wraps async route handlers, forwards errors to next()
    BaseRepository.js   generic CRUD + filter + search + pagination over any table
  services/        <- external API integrations (timeout + error handling pattern)
  database/
    connection.js    pg Pool, import `db.query(text, params)` anywhere
    schema.sql        source of truth for tables/indexes/triggers
    migrate.js / seed.js
  validators/       <- one file per resource, express-validator chains
  repositories/     <- one file per resource, extends BaseRepository
  controllers/      <- one file per resource, thin: validate → repo call → respond
  routes/           <- one file per resource, wires validators + controllers
  middleware/       <- errorHandler, notFound, validate, pagination
```

### Adding a new resource in a future app

1. Add a table to `schema.sql`.
2. `repositories/xRepository.js` — `class XRepository extends BaseRepository { constructor() { super('x', ['status'], ['name']); } }`
3. `validators/xValidators.js` — express-validator chains for list/create/update.
4. `controllers/xController.js` — thin handlers using `asyncHandler`, `ApiResponse`, `ApiError`.
5. `routes/xRoutes.js` — wire it up, mount in `routes/index.js`.

`BaseRepository` already gives filtering, search, and pagination for free.

## Assumptions

- **No authentication layer.** The spec's bonus list marks login/auth as optional. "Tasks assigned to the current user" on the dashboard is implemented via an optional `?userId=` query param that the frontend supplies from a simple "acting as" user picker (persisted in `localStorage`, not a real session). Swapping in real auth later just means deriving that id from a verified session instead of a query param.
- **Task activity history** (bonus) is not implemented — comments cover the "notes" requirement; a full audit log was left out to keep scope focused on the core requirements.
- SQLite was an acceptable alternative per the brief; PostgreSQL was used since it was explicitly preferred.

## Security notes

- All SQL uses parameterized queries (`$1, $2...`); filter/sort column names are restricted to developer-defined whitelists, never raw user input.
- `helmet` sets standard security headers; `cors` is open by default — restrict `origin` in `app.js` before deploying publicly.
- No authentication/authorization layer is included — add JWT/session auth in front of the routes before exposing this beyond trusted internal use.
