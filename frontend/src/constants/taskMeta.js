/**
 * Single source of truth for task STATUS and PRIORITY values on the frontend.
 *
 * Every place that used to hardcode ['pending', 'in_progress', ...] or
 * { pending: 'Pending', ... } (StatusBadge, PriorityBadge, TaskCard,
 * TasksPage, KanbanPage, TaskFormModal, ...) now imports from here instead.
 *
 * To add/rename/remove a status or priority in the future, edit this file
 * only (plus the matching CHECK constraint in
 * backend/src/database/schema.sql and backend/src/constants/taskMeta.js) —
 * no other component needs to change.
 */

export const STATUS_META = {
  pending: { label: 'Pending', color: 'var(--status-pending)' },
  in_progress: { label: 'In progress', color: 'var(--status-in_progress)' },
  completed: { label: 'Completed', color: 'var(--status-completed)' },
  blocked: { label: 'Blocked', color: 'var(--status-blocked)' },
};

export const PRIORITY_META = {
  low: { label: 'Low', level: 1 },
  medium: { label: 'Medium', level: 2 },
  high: { label: 'High', level: 3 },
  urgent: { label: 'Urgent', level: 4 },
};

export const STATUSES = Object.keys(STATUS_META);
export const PRIORITIES = Object.keys(PRIORITY_META);

export const STATUS_OPTIONS = STATUSES.map((value) => ({ value, label: STATUS_META[value].label }));
export const PRIORITY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_META[value].label }));

export const statusLabel = (status) => STATUS_META[status]?.label || status;
export const priorityLabel = (priority) => PRIORITY_META[priority]?.label || priority;
export const priorityLevel = (priority) => PRIORITY_META[priority]?.level || 1;
export const statusColor = (status) => STATUS_META[status]?.color || 'var(--ink-faint)';
