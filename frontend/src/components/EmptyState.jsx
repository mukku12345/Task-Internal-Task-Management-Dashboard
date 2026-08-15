export default function EmptyState({ title, description, action }) {
  return (
    <div className="px-6 py-14 text-center text-ink-soft">
      <div className="mb-1.5 font-display text-[15px] text-ink">{title}</div>
      {description && <div>{description}</div>}
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
}
