import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

/**
 * Reusable card used by the Kanban board (draggable) and could be reused
 * anywhere else a compact task summary is useful.
 */
export default function TaskCard({ task, assigneeName, draggable = false, onDragStart, onDragEnd, onClick, dragging }) {
  return (
    <div
      className={`cursor-grab rounded-sm border border-border bg-surface p-2.5 px-3 shadow-sm transition-all duration-150 hover:shadow-md ${
        dragging ? 'opacity-40' : ''
      }`}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
    >
      <div className="mb-2 text-[13px] font-medium">{task.title}</div>
      <div className="flex items-center justify-between gap-2">
        <PriorityBadge priority={task.priority} />
        <span className="overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[11px] text-ink-faint">
          {assigneeName || 'Unassigned'}
        </span>
      </div>
      {task.due_date && (
        <div className="mt-1.5 font-mono text-[10.5px] text-ink-faint">Due {task.due_date.slice(0, 10)}</div>
      )}
    </div>
  );
}
