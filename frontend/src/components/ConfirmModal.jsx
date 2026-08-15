import Modal from './Modal';
import Button from './ui/Button';

/**
 * Reusable confirmation dialog for destructive actions (delete, etc.),
 * replacing window.confirm so it matches the app's own visual style and
 * works the same on desktop and mobile.
 */
export default function ConfirmModal({
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
  loading = false,
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      {message && <p className="mt-0 text-ink-soft">{message}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant={variant} onClick={onConfirm} disabled={loading}>
          {loading ? 'Working…' : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
