import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import { usersApi } from '../api/users';
import { useDebounce } from '../hooks/useDebounce';
import Spinner from '../components/Spinner';
import Banner from '../components/Banner';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import { STATUS_META, STATUSES } from '../constants/taskMeta';
import { useToast } from '../context/ToastContext';

const COLUMNS = STATUSES.map((status) => ({ status, label: STATUS_META[status].label }));

export default function KanbanPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);

  // Same filter set as the Tasks list page, via the shared TaskFilters
  // component — status here narrows which column(s) show cards, on top
  // of the board's usual column layout.
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [assignee, setAssignee] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput);

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([tasksApi.list({ limit: 200, sortBy: 'updated_at', sortOrder: 'desc' }), usersApi.list({ limit: 100 })])
      .then(([taskRes, userRes]) => {
        setTasks(taskRes.data);
        setUsers(userRes.data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const usersById = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (status && t.status !== status) return false;
      if (priority && t.priority !== priority) return false;
      if (assignee && String(t.assigned_to || '') !== String(assignee)) return false;
      if (q && !`${t.title} ${t.description || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, status, priority, assignee, search]);

  const columns = useMemo(
    () => COLUMNS.map((col) => ({ ...col, tasks: filteredTasks.filter((t) => t.status === col.status) })),
    [filteredTasks]
  );
  const filtersActive = Boolean(status || priority || assignee || search);

  const handleDrop = async (dropStatus) => {
    setDragOverStatus(null);
    if (!draggingId) return;
    const task = tasks.find((t) => t.id === draggingId);
    setDraggingId(null);
    if (!task || task.status === dropStatus) return;

    // Optimistic update so the card moves instantly; roll back on failure.
    const previous = tasks;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: dropStatus } : t)));
    try {
      await tasksApi.update(task.id, { status: dropStatus });
    } catch (err) {
      setTasks(previous);
      setError(err.message);
      toast.error(err.message);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl">Kanban board</h1>
          <p className="mt-1 text-[13.5px] text-ink-soft">Drag a card to change its status — updates the database immediately.</p>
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

      <div className="grid grid-cols-1 items-start gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {columns.map((col) => (
          <div
            key={col.status}
            className={`min-h-[200px] rounded-md border p-3 transition-colors duration-150 ${
              dragOverStatus === col.status ? 'border-accent bg-accent-soft' : 'border-border bg-surface-sunken'
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverStatus(col.status);
            }}
            onDragLeave={() => setDragOverStatus((prev) => (prev === col.status ? null : prev))}
            onDrop={() => handleDrop(col.status)}
          >
            <div className="mb-2.5 flex items-center justify-between px-0.5">
              <span className="flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.03em] text-ink-soft">
                <span className="h-2 w-2 rounded-full" style={{ background: `var(--status-${col.status})` }} />
                {col.label}
              </span>
              <span className="rounded-full border border-border bg-surface px-[7px] font-mono text-[11px] text-ink-faint">
                {col.tasks.length}
              </span>
            </div>

            <div className="flex min-h-[60px] flex-col gap-2">
              {col.tasks.length === 0 && (
                <div className="px-1 py-3 text-center text-xs text-ink-faint">
                  {filtersActive ? 'No tasks match these filters' : 'Drop a task here'}
                </div>
              )}
              {col.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  assigneeName={usersById[task.assigned_to]?.name}
                  draggable
                  dragging={draggingId === task.id}
                  onDragStart={() => setDraggingId(task.id)}
                  onDragEnd={() => setDraggingId(null)}
                  onClick={() => navigate(`/tasks/${task.id}`, { state: { from: '/kanban' } })}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
