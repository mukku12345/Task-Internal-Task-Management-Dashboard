import { useState } from 'react';
import Modal from './Modal';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../constants/taskMeta';

const emptyForm = {
  title: '',
  description: '',
  status: 'pending',
  priority: 'medium',
  assigned_to: '',
  due_date: '',
};

export default function TaskFormModal({ task, users, onClose, onSubmit, submitting, fieldErrors, formError }) {
  const [form, setForm] = useState(
    task
      ? {
          title: task.title || '',
          description: task.description || '',
          status: task.status || 'pending',
          priority: task.priority || 'medium',
          assigned_to: task.assigned_to || '',
          due_date: task.due_date ? task.due_date.slice(0, 10) : '',
        }
      : emptyForm
  );

  const errorFor = (field) => fieldErrors?.find((e) => e.field === field)?.message;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      title: form.title,
      description: form.description || null,
      status: form.status,
      priority: form.priority,
      assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      due_date: form.due_date || null,
    });
  };

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {formError && <div className="mb-3.5 rounded-sm bg-danger-soft px-3 py-2.5 text-[12.5px] text-danger">{formError}</div>}

        <div className="mb-3.5 flex flex-col gap-1.5">
          <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="title">Title</label>
          <input
            id="title"
            className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
            value={form.title}
            onChange={update('title')}
            autoFocus
            required
          />
          {errorFor('title') && <span className="text-xs text-danger">{errorFor('title')}</span>}
        </div>

        <div className="mb-3.5 flex flex-col gap-1.5">
          <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="description">Description</label>
          <textarea
            id="description"
            className="min-h-[72px] w-full resize-y rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
            value={form.description}
            onChange={update('description')}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="mb-3.5 flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="status">Status</label>
            <select
              id="status"
              className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
              value={form.status}
              onChange={update('status')}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="mb-3.5 flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="priority">Priority</label>
            <select
              id="priority"
              className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
              value={form.priority}
              onChange={update('priority')}
            >
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="mb-3.5 flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="assignee">Assignee</label>
            <select
              id="assignee"
              className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
              value={form.assigned_to}
              onChange={update('assigned_to')}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
            {errorFor('assigned_to') && <span className="text-xs text-danger">{errorFor('assigned_to')}</span>}
          </div>
          <div className="mb-3.5 flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-ink-soft" htmlFor="due_date">Due date</label>
            <input
              id="due_date"
              type="date"
              className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
              value={form.due_date}
              onChange={update('due_date')}
            />
            {errorFor('due_date') && <span className="text-xs text-danger">{errorFor('due_date')}</span>}
          </div>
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
            {submitting ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
