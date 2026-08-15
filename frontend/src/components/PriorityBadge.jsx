import { priorityLabel, priorityLevel } from '../constants/taskMeta';

/**
 * Signature element: priority is shown as filled tick marks (1-4)
 * rather than another color, so status color and priority severity
 * never compete for the same visual channel. The label next to the
 * ticks spells out the priority ("Urgent", "High", ...) so it's not
 * only readable at a glance from the tick count.
 */
export default function PriorityBadge({ priority, showLabel = true }) {
  const filled = priorityLevel(priority);
  return (
    <span className="inline-flex items-center gap-0.5" title={`Priority: ${priorityLabel(priority)}`}>
      {[1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={`h-[13px] w-[5px] rounded-[1px] ${i <= filled ? 'bg-ink' : 'bg-border-strong'}`}
        />
      ))}
      {showLabel && (
        <span className="ml-1.5 font-mono text-[11px] capitalize text-ink-faint">{priorityLabel(priority)}</span>
      )}
    </span>
  );
}
