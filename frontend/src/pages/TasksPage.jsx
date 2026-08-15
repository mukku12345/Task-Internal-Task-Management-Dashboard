import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import { usersApi } from '../api/users';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import Banner from '../components/Banner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import TaskFormModal from '../components/TaskFormModal';
import ConfirmModal from '../components/ConfirmModal';
import TaskFilters from '../components/TaskFilters';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';

export default function TasksPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [assignee, setAssignee] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const search = useDebounce(searchInput);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState([]);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    usersApi.list({ limit: 100 }).then((res) => setUsers(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setPage(1);
  }, [status, priority, assignee, search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    tasksApi
      .list({ status, priority, assignee, search, page, limit: 10, sortBy, sortOrder })
      .then((res) => {
        if (cancelled) return;
        setTasks(res.data);
        setPagination(res.meta?.pagination);
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [status, priority, assignee, search, page, sortBy, sortOrder]);

  const usersById = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const openCreate = () => {
    setEditingTask(null);
    setFieldErrors([]);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setFieldErrors([]);
    setFormError('');
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await tasksApi.remove(deleteTarget.id);

      setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setPagination((prev) => {
        if (!prev) return prev;
        const total = prev.total - 1;
        return { ...prev, total, totalPages: Math.max(Math.ceil(total / 10), 1) };
      });

      toast.success(res.message || 'Task deleted successfully');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setFieldErrors([]);
    setFormError('');
    try {
      if (editingTask) {
        const res = await tasksApi.update(editingTask.id, payload);
        setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? { ...t, ...res.data } : t)));
        toast.success(res.message || 'Task updated successfully');
      } else {
        const createRes = await tasksApi.create(payload);
        const res = await tasksApi.list({ status, priority, assignee, search, page: 1, limit: 10, sortBy, sortOrder });
        setPage(1);
        setTasks(res.data);
        setPagination(res.meta?.pagination);
        toast.success(createRes.message || 'Task created successfully');
      }
      setModalOpen(false);
    } catch (err) {
      if (err.errors?.length) {
        setFieldErrors(err.errors);
      } else {
        setFormError(err.message);
      }
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'title', label: 'Title', sortable: true, render: (t) => <span className="font-medium">{t.title}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (t) => <StatusBadge status={t.status} /> },
    { key: 'priority', label: 'Priority', sortable: true, render: (t) => <PriorityBadge priority={t.priority} /> },
    {
      key: 'assignee',
      label: 'Assignee',
      render: (t) => t.assignee?.name || usersById[t.assigned_to]?.name || <span className="font-mono text-xs text-ink-faint">Unassigned</span>,
    },
    { key: 'due_date', label: 'Due', sortable: true, render: (t) => <span className="font-mono text-xs text-ink-faint">{t.due_date ? t.due_date.slice(0, 10) : '—'}</span> },
    { key: 'created_at', label: 'Created', sortable: true, render: (t) => <span className="font-mono text-xs text-ink-faint">{t.created_at?.slice(0, 10)}</span> },
    { key: 'updated_at', label: 'Updated', sortable: true, render: (t) => <span className="font-mono text-xs text-ink-faint">{t.updated_at?.slice(0, 10)}</span> },
    {
      key: 'actions',
      label: '',
      render: (t) => (
        <div className="flex justify-end gap-1.5">
          <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); openEdit(t); }}>Edit</Button>
          <Button variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); setDeleteTarget(t); }}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl">Tasks</h1>
          <p className="mt-1 text-[13.5px] text-ink-soft">{pagination ? `${pagination.total} tasks` : 'Loading…'}</p>
        </div>
        <div className="flex flex-shrink-0 flex-wrap gap-2">
          <Button onClick={openCreate}>+ New task</Button>
        </div>
      </div>

      <TaskFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        assignee={assignee}
        onAssigneeChange={setAssignee}
        users={users}
      />

      <Banner>{error}</Banner>

      <div className="overflow-x-auto rounded-md border border-border bg-surface lg:overflow-hidden">
        {loading ? (
          <Spinner />
        ) : tasks.length === 0 ? (
          <EmptyState
            title="No tasks match these filters"
            description="Try clearing a filter, or create the first task."
            action={<Button size="sm" onClick={openCreate}>+ New task</Button>}
          />
        ) : (
          <div className="min-w-[640px] lg:min-w-0">
            <Table
              columns={columns}
              rows={tasks}
              onRowClick={(t) => navigate(`/tasks/${t.id}`, { state: { from: '/tasks' } })}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
          </div>
        )}
        {!loading && tasks.length > 0 && <Pagination pagination={pagination} onPageChange={setPage} />}
      </div>

      {modalOpen && (
        <TaskFormModal
          task={editingTask}
          users={users}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
          submitting={submitting}
          fieldErrors={fieldErrors}
          formError={formError}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete task"
          message={`Delete "${deleteTarget.title}"? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
