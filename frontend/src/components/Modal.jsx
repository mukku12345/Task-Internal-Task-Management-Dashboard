import { useEffect } from 'react';

export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 py-16"
      style={{ background: 'var(--scrim)' }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-[480px] rounded-lg bg-surface p-6 shadow-md" role="dialog" aria-modal="true" aria-label={title}>
        <div className="mb-[18px] flex items-center justify-between">
          <h3>{title}</h3>
          <button
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-transparent bg-transparent px-2.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition-colors hover:bg-surface-sunken hover:text-ink"
            onClick={onClose}
            aria-label="Close"
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
