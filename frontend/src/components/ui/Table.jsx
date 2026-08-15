/**
 * Generic table shell. Pass `columns` (array of { key, label, sortable, render? })
 * and `rows` (array of data objects). Row click and per-row actions are
 * handled by the caller via onRowClick / the `actions` render prop so this
 * component stays reusable across any resource (tasks, users, ...).
 */
export default function Table({ columns, rows, onRowClick, rowKey = 'id', sortBy, sortOrder, onSort, emptyMessage }) {
  if (!rows || rows.length === 0) {
    return <div className="px-6 py-14 text-center text-ink-soft">{emptyMessage || 'No records found.'}</div>;
  }

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          {columns.map((col) => (
            <th
              key={col.key}
              onClick={col.sortable ? () => onSort?.(col.key) : undefined}
              className={`border-b border-border bg-surface-sunken px-4 py-[11px] text-left font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-faint ${
                col.sortable ? 'cursor-pointer select-none hover:text-ink' : ''
              }`}
            >
              {col.label}
              {col.sortable && sortBy === col.key && (sortOrder === 'asc' ? ' \u2191' : ' \u2193')}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={row[rowKey]}
            className={onRowClick ? 'cursor-pointer transition-colors hover:bg-surface-sunken' : ''}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
          >
            {columns.map((col) => (
              <td key={col.key} className="border-b border-border px-4 py-[13px] align-middle [tr:last-child_&]:border-b-0">
                {col.render ? col.render(row) : row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
