import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/dashboard';
import { useCurrentUser } from '../context/CurrentUserContext';
import Spinner from '../components/Spinner';
import Banner from '../components/Banner';
import StatusBadge from '../components/StatusBadge';

const STATUS_ORDER = ['pending', 'in_progress', 'completed', 'blocked'];
const PRIORITY_ORDER = ['low', 'medium', 'high', 'urgent'];

export default function DashboardPage() {
  const { currentUser, currentUserId } = useCurrentUser();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    dashboardApi
      .get(currentUserId ? { userId: currentUserId } : undefined)
      .then((res) => !cancelled && setData(res.data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [currentUserId]);

  if (loading) return <Spinner />;
  if (error) return <Banner>{error}</Banner>;
  if (!data) return null;

  const statusMap = Object.fromEntries(data.tasksByStatus.map((s) => [s.status, s.count]));
  const priorityMap = Object.fromEntries(data.tasksByPriority.map((p) => [p.priority, p.count]));
  const maxStatus = Math.max(1, ...Object.values(statusMap));
  const maxPriority = Math.max(1, ...Object.values(priorityMap));

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl">Dashboard</h1>
          <p className="mt-1 text-[13.5px] text-ink-soft">
            A quick overview of the team's work{currentUser ? ` — viewing as ${currentUser.name}` : ''}.
          </p>
        </div>
      </div>

      <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border border-border bg-surface p-[18px]">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-faint">Total tasks</div>
          <div className="font-display text-[30px] font-semibold">{data.totals.totalTasks}</div>
        </div>
        <div className="rounded-md border border-border bg-surface p-[18px]">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-faint">Pending</div>
          <div className="font-display text-[30px] font-semibold">{data.totals.pendingTasks}</div>
        </div>
        <div className="rounded-md border border-border bg-surface p-[18px]">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-faint">In progress</div>
          <div className="font-display text-[30px] font-semibold">{data.totals.inProgressTasks}</div>
        </div>
        <div className="rounded-md border border-border bg-surface p-[18px]">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-faint">Completed</div>
          <div className="font-display text-[30px] font-semibold">{data.totals.completedTasks}</div>
        </div>
        <div className="rounded-md border border-border bg-surface p-[18px]">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-faint">Overdue</div>
          <div className={`font-display text-[30px] font-semibold ${data.totals.overdueTasks > 0 ? 'text-danger' : ''}`}>
            {data.totals.overdueTasks}
          </div>
        </div>
        <div className="rounded-md border border-border bg-surface p-[18px]">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-faint">Assigned to me</div>
          <div className="font-display text-[30px] font-semibold">{data.totals.assignedToCurrentUser}</div>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-md border border-border bg-surface p-5">
          <h3 className="mb-3.5 text-sm">By status</h3>
          {STATUS_ORDER.map((s) => (
            <div className="mb-2.5 grid grid-cols-[96px_1fr_32px] items-center gap-2.5 text-[12.5px]" key={s}>
              <span className="font-mono text-[11.5px] capitalize text-ink-soft">{s.replace('_', ' ')}</span>
              <span className="h-2 overflow-hidden rounded-full bg-surface-sunken">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${((statusMap[s] || 0) / maxStatus) * 100}%`,
                    background: `var(--status-${s})`,
                  }}
                />
              </span>
              <span className="text-right font-mono text-ink-soft">{statusMap[s] || 0}</span>
            </div>
          ))}
        </div>

        <div className="rounded-md border border-border bg-surface p-5">
          <h3 className="mb-3.5 text-sm">By priority</h3>
          {PRIORITY_ORDER.map((p) => (
            <div className="mb-2.5 grid grid-cols-[96px_1fr_32px] items-center gap-2.5 text-[12.5px]" key={p}>
              <span className="font-mono text-[11.5px] capitalize text-ink-soft">{p}</span>
              <span className="h-2 overflow-hidden rounded-full bg-surface-sunken">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${((priorityMap[p] || 0) / maxPriority) * 100}%`, background: 'var(--ink)' }}
                />
              </span>
              <span className="text-right font-mono text-ink-soft">{priorityMap[p] || 0}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-md border border-border bg-surface p-5">
          <h3 className="mb-3.5 text-sm">Recent tasks</h3>
          {data.recentTasks.length === 0 && <p className="text-ink-faint">No tasks yet.</p>}
          {data.recentTasks.map((t) => (
            <Link
              key={t.id}
              to={`/tasks/${t.id}`}
              className="flex items-center justify-between border-b border-border py-[9px] text-inherit no-underline last:border-b-0"
            >
              <span>{t.title}</span>
              <StatusBadge status={t.status} />
            </Link>
          ))}
        </div>

        <div className="rounded-md border border-border bg-surface p-5">
          <h3 className="mb-3.5 text-sm">Open tasks per person</h3>
          {data.tasksPerAssignee.map((p) => (
            <div className="flex items-center justify-between border-b border-border py-2 text-[13px] last:border-b-0" key={p.user_id}>
              <span>{p.name}</span>
              <span className="rounded-full bg-surface-sunken px-2 font-mono text-xs text-ink-soft">{p.task_count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
