import Select from './ui/Select';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../constants/taskMeta';

/**
 * Reusable task-filter toolbar (search + status + priority + assignee).
 * Used by both TasksPage and KanbanPage so filtering logic/markup lives
 * in exactly one place — add a new filter here and every page that
 * renders <TaskFilters /> gets it.
 *
 * Every prop is optional/controlled: pass only the value + on*Change pair
 * for the filters a given page needs, and set the matching show* flag to
 * false to hide a filter that page doesn't use.
 */
export default function TaskFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  assignee,
  onAssigneeChange,
  users = [],
  showSearch = true,
  showStatus = true,
  showPriority = true,
  showAssignee = true,
  searchPlaceholder = 'Search title or description…',
}) {
  return (
    <div className="mb-[18px] flex flex-wrap items-center gap-2.5">
      {showSearch && (
        <div className="relative flex-[1_1_220px] [&_input]:pl-[30px]">
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-ink-faint">
            ?
          </span>
          <input
            className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>
      )}
      {showStatus && (
        <Select
          wrapperClassName="!mb-0 w-[150px]"
          value={status}
          onChange={(e) => onStatusChange?.(e.target.value)}
          placeholder="All statuses"
          options={STATUS_OPTIONS}
        />
      )}
      {showPriority && (
        <Select
          wrapperClassName="!mb-0 w-[140px]"
          value={priority}
          onChange={(e) => onPriorityChange?.(e.target.value)}
          placeholder="All priorities"
          options={PRIORITY_OPTIONS}
        />
      )}
      {showAssignee && (
        <Select
          wrapperClassName="!mb-0 w-[160px]"
          value={assignee}
          onChange={(e) => onAssigneeChange?.(e.target.value)}
          placeholder="All assignees"
          options={users.map((u) => ({ value: u.id, label: u.name }))}
        />
      )}
    </div>
  );
}
