/**
 * Reusable text input with an optional label and error message.
 */
export default function Input({ label, id, error, className = '', wrapperClassName = '', ...props }) {
  return (
    <div className={`mb-3.5 flex flex-col gap-1.5 ${wrapperClassName}`.trim()}>
      {label && (
        <label className="text-[12.5px] font-medium text-ink-soft" htmlFor={id}>
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none ${className}`.trim()}
        {...props}
      />
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
}
