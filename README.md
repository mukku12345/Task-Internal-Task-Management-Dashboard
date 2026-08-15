# Task Manager — Internal Task \& Management Dashboard

Full-stack internal tool for a team to create, manage, track, and view
tasks from a central dashboard: Express + PostgreSQL API, and a React
(Vite) frontend with a list view, a drag-and-drop Kanban board, and a
comment thread per task.

```
task-manager-app/
  backend/    Express API + PostgreSQL (see backend/README.md)
  frontend/   React + Vite SPA (see frontend/README.md)
```

## Tech stack

* **Frontend**: React, Vite, React Router. Taiwind CSS design.
**Backend**: Node.js + Express, PostgreSQL via `pg` (no ORM).
* **Database**: PostgreSQL.

## Setup instructions

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env        # set DATABASE\_URL to your Postgres instance
npm run migrate             # creates tables (safe to re-run)
npm run seed                # optional sample data
npm start                   # http://localhost:3000
```

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
cp .env.example .env        # VITE\_API\_BASE\_URL defaults to http://localhost:3000/api
npm run dev                 # http://localhost:5173
```

Open `http://localhost:5173`.

## Environment variables

**backend/.env**

|Variable|Default|Purpose|
|-|-|-|
|`PORT`|`3000`|API port|
|`NODE\_ENV`|`development`|affects error verbosity and request logging|
|`DATABASE\_URL`|—|PostgreSQL connection string|
|`DB\_SSL`|`false`|set `true` for managed Postgres providers that require SSL|
|`EXTERNAL\_DIRECTORY\_API\_URL`|https://jsonplaceholder.typicode.com<br />|This third party api gives dummy user list |
|`https://jsonplaceholder.typicode.com`|-|empty because there is no need api key to get data from third party api if need then we keep in it and use in backned side|

**frontend/.env**

|Variable|Default|Purpose|
|-|-|-|
|`VITE\_API\_BASE\_URL`|`http://localhost:3000/api`|base URL the SPA calls|

## Database setup

```bash
# in psql, or via any Postgres client:
CREATE DATABASE task\_manager;
```

```bash
cd backend
npm run migrate   # applies backend/src/database/schema.sql
npm run seed       # optional — 4 users, 6 tasks, 3 comments
```

Schema (see `backend/README.md` for full column list and relationships):

* **users**(id, name, email, role, created\_at)
* **tasks**(id, title, description, status, priority, assigned\_to → users.id, due\_date, created\_at, updated\_at)
* **comments**(id, task\_id → tasks.id, user\_id → users.id, comment, created\_at)

`status` is one of `pending | in\_progress | completed | blocked`.
`priority` is one of `low | medium | high | urgent`.

## API documentation

Full endpoint list, query parameters, request/response shapes, and status
codes are documented in **`backend/README.md`**. Summary:

```
GET    /api/tasks?status=\&priority=\&assignee=\&search=\&page=\&limit=\&sortBy=\&sortOrder=
GET    /api/tasks/:id
POST   /api/tasks
PUT    /api/tasks/:id
DELETE /api/tasks/:id
GET    /api/tasks/:id/comments
POST   /api/tasks/:id/comments
DELETE /api/comments/:id

GET    /api/users?role=\&search=\&page=\&limit=
GET    /api/users/:id
POST   /api/users
PUT    /api/users/:id
DELETE /api/users/:id

GET    /api/dashboard?userId=

GET    /api/external/users   # external directory integration (JSONPlaceholder)
```

## What's implemented vs. the brief

* ✅ Dashboard: total/pending/in-progress/completed/overdue counts + tasks assigned to the current user
* ✅ Full task CRUD, assignment, priority, due date, status, description, comments
* ✅ Task list with search, status/priority/assignee filters, sorting, and backend-driven pagination
* ✅ REST API with validation, proper status codes, error handling, pagination, filtering, search
* ✅ Users/Tasks/Comments schema with FK relationships (cascade deletes on comments, `SET NULL` on unassigned tasks)
* ✅ Reusable frontend components (`Button`, `Input`, `Select`, `Table`, `Modal`, `Pagination`, `StatusBadge`, `PriorityBadge`, `TaskCard`) and backend layers (routes/controllers/services/repositories/validators/utils)
* ✅ External API integration (`GET /api/external/users`) with timeout, error handling, and rate-limit awareness
* ✅ Task details page with full info + comments, editable in place
* ✅ Loading/empty/error states, confirmation prompts before delete
* ✅ **Bonus:** Kanban board with real drag-and-drop, dark mode backed by the same API as the list view
* ⚠️ Not implemented (optional bonus items): authentication, role-based access, activity history log, file attachments, notifications, websockets, Docker, automated tests

## Assumptions

* **No authentication.** The brief lists login as an optional bonus. "Tasks assigned to the current user" is implemented via a sidebar "Acting as" user picker instead of a real session — see each subfolder's README for exactly how.
* Postgres is required to run the backend as configured (SQLite was noted as acceptable in the brief, but Postgres was chosen since it was preferred).

See `backend/README.md` and `frontend/README.md` for full details.

