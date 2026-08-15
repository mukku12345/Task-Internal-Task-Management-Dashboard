import { createContext, useCallback, useContext, useRef, useState } from 'react';

/**
 * Global toast notifications for "did my last action work" feedback —
 * create/update/delete success, or any API failure. Call useToast()
 * anywhere and use toast.success(msg) / toast.error(msg). Backend
 * responses already include a human-readable `message`, so most call
 * sites just do `toast.success(res.message)` / `toast.error(err.message)`
 * instead of hardcoding copy on the frontend.
 */
const ToastContext = createContext(null);
let idSeq = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    clearTimeout(timers.current[id]);
    delete timers.current[id];
  }, []);

  const push = useCallback(
    (type, message, duration = 4000) => {
      if (!message) return;
      const id = ++idSeq;
      setToasts((prev) => [...prev, { id, type, message }]);
      timers.current[id] = setTimeout(() => dismiss(id), duration);
    },
    [dismiss]
  );

  const toast = {
    success: (message, duration) => push('success', message, duration),
    error: (message, duration) => push('error', message, duration ?? 6000),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="fixed right-4 top-4 z-[200] flex max-w-[min(360px,calc(100vw-32px))] flex-col gap-2 max-sm:left-4 max-sm:right-4 max-sm:max-w-none"
        aria-live="polite"
        aria-atomic="true"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex animate-toast-in items-start gap-2.5 rounded-sm border border-border border-l-[3px] bg-surface p-2.5 px-3 text-[13px] shadow-md ${
              t.type === 'success' ? 'border-l-success' : 'border-l-danger'
            }`}
            role="status"
          >
            <span
              className={`mt-px flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                t.type === 'success' ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
              }`}
            >
              {t.type === 'success' ? '\u2713' : '!'}
            </span>
            <span className="flex-1 leading-snug text-ink">{t.message}</span>
            <button
              className="flex-shrink-0 px-0.5 text-base leading-none text-ink-faint hover:text-ink"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
