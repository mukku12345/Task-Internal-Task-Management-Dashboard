/**
 * Reusable select with an optional label and error message.
 * options: [{ value, label }]
 */
export default function Select({ label, id, error, options = [], placeholder, className = '', wrapperClassName = '', ...props }) {
  return (
    <div className={`mb-3.5 flex flex-col gap-1.5 ${wrapperClassName}`.trim()}>
      {label && (
        <label className="text-[12.5px] font-medium text-ink-soft" htmlFor={id}>
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none ${className}`.trim()}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}
