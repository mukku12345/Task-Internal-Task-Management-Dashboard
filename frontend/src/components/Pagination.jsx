export default function Pagination({ pagination, onPageChange }) {
  if (!pagination) return null;
  const { page, totalPages, total } = pagination;

  return (
    <div className="flex items-center justify-between border-t border-border px-4 py-3 font-mono text-xs text-ink-soft">
      <span>{total} total &middot; page {page} of {totalPages}</span>
      <div className="flex gap-1.5">
        <button
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-border-strong bg-surface px-2.5 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-55"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <button
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-border-strong bg-surface px-2.5 py-1.5 text-[12.5px] font-medium text-ink transition-colors hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-55"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
