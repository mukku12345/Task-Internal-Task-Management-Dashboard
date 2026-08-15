# Task Manager — Frontend

React + Vite single-page app for the Task Manager API: Dashboard, Tasks
(list + Kanban board), Task detail with comments, and Users (with an
external-directory import).

## Setup

```bash
npm install
cp .env.example .env   # point VITE_API_BASE_URL at your running backend
npm run dev             # http://localhost:5173
```

Build for production: `npm run build` (outputs to `dist/`), preview with `npm run preview`.

## Pages

- **Dashboard** (`/`) — total/pending/in-progress/completed/overdue task counts, tasks assigned to the currently "acting as" user, status/priority breakdowns, recent tasks, open tasks per person.
- **Tasks** (`/tasks`) — server-driven filtering (status/priority/assignee), debounced search, sortable columns, pagination, create/edit/delete.
- **Kanban** (`/kanban`) — the same tasks as draggable cards across Pending / In Progress / Completed / Blocked columns; dropping a card issues a real `PUT /api/tasks/:id` to persist the new status.
- **Task detail** (`/tasks/:id`) — full task info, editable, comment thread.
- **Users** (`/users`) — list/filter/search/create/delete, plus "Import from external directory" which calls the backend's `/api/external/users` integration and lets you add any of those people as a local user.

## Structure

```
src/
  api/              reusable fetch client (client.js) + one thin module per resource
  components/
    ui/             generic primitives: Button, Input, Select, Table
    StatusBadge, PriorityBadge, TaskCard, Modal, Pagination, Sidebar, ...
  context/          CurrentUserContext ("acting as" user, see Assumptions below)
  hooks/            useDebounce
  pages/            DashboardPage, TasksPage, KanbanPage, TaskDetailPage, UsersPage
  styles/           index.css — design tokens (colors/type/spacing) + component styles
```

`api/client.js` is written to be copied as-is into future apps: it wraps `fetch`,
builds query strings, and normalizes the backend's `{ success, message, data, meta }`
envelope into thrown `ApiClientError`s with field-level `errors`. Only the small
per-resource files (`tasks.js`, `users.js`, ...) need to change for a new project.

Status, priority, and assignee are never hardcoded or computed on the
frontend — every page reads them from the API response and writes changes
back through it (including drag-and-drop on the Kanban board).

## Design notes

Custom CSS design system (tokens in `styles/index.css`) rather than Tailwind,
since a distinct visual identity mattered more here than utility classes —
see the file's comments for the palette/type rationale. The component split
(`ui/Button`, `ui/Input`, `ui/Select`, `ui/Table`, `StatusBadge`,
`PriorityBadge`, `TaskCard`, `Pagination`, `Modal`) mirrors what the brief
asked for regardless of styling approach.

- **Status** is shown as a colored tag — color is used only for this one functional signal.
- **Priority** is shown as filled tick marks (1–4) instead of a second color, so severity and status never compete visually.
- Type: Space Grotesk (headings), Inter (body), IBM Plex Mono (ids, dates, counts).

## Assumptions

- No login/auth screen. A sidebar "Acting as" picker (backed by `CurrentUserContext`, persisted in `localStorage`) stands in for a logged-in user so the dashboard's "assigned to current user" card and the comment form's author field have somewhere to read from. Swapping in real auth later is a matter of replacing that context's source, not touching any page.
