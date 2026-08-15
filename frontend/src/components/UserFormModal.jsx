import { useState } from 'react';
import Modal from './Modal';

const ROLES = ['member', 'manager', 'admin'];

export default function UserFormModal({ user, onClose, onSubmit, submitting, fieldErrors, formError }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || 'member',
  });
  const errorFor = (field) => fieldErrors?.find((e) => e.field === field)?.message;
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal title={user ? 'Edit user' : 'New user'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {formError && <div className="mb-3.5 rounded-sm bg-danger-soft px-3 py-2.5 text-[12.5px] text-danger">{formError}</div>}

        <div className="mb-3.5 flex flex-col gap-1.5">
          <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="name">Name</label>
          <input
            id="name"
            className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
            value={form.name}
            onChange={update('name')}
            autoFocus
            required
          />
          {errorFor('name') && <span className="text-xs text-danger">{errorFor('name')}</span>}
        </div>
        <div className="mb-3.5 flex flex-col gap-1.5">
          <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
            value={form.email}
            onChange={update('email')}
            required
          />
          {errorFor('email') && <span className="text-xs text-danger">{errorFor('email')}</span>}
        </div>
        <div className="mb-3.5 flex flex-col gap-1.5">
          <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="role">Role</label>
          <select
            id="role"
            className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
            value={form.role}
            onChange={update('role')}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          {errorFor('role') && <span className="text-xs text-danger">{errorFor('role')}</span>}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-border-strong bg-surface px-3.5 py-2.5 text-[13.5px] font-medium text-ink transition-colors hover:bg-surface-sunken"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-transparent bg-accent px-3.5 py-2.5 text-[13.5px] font-medium text-accent-ink transition-colors hover:enabled:bg-accent-hover disabled:cursor-not-allowed disabled:pointer-events-none disabled:opacity-55"
            disabled={submitting}
          >
            {submitting ? 'Saving…' : user ? 'Save changes' : 'Create user'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
