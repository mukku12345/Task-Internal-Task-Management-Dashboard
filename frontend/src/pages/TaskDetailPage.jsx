import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import { usersApi } from '../api/users';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import Banner from '../components/Banner';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import TaskFormModal from '../components/TaskFormModal';
import ConfirmModal from '../components/ConfirmModal';

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  // Where to go back to: wherever the person came from (Tasks list or
  // Kanban board). Falls back to the Tasks list if this page was opened
  // directly (e.g. a bookmarked/refreshed URL, which has no nav history).
  const backTo = location.state?.from || '/tasks';

  const [task, setTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState([]);
  const [formError, setFormError] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [commentText, setCommentText] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [taskRes, commentsRes, usersRes] = await Promise.all([
        tasksApi.get(id),
        tasksApi.listComments(id, { limit: 50 }),
        usersApi.list({ limit: 100 }),
      ]);
      setTask(taskRes.data);
      setComments(commentsRes.data);
      setUsers(usersRes.data);
      if (!commentAuthor && usersRes.data[0]) setCommentAuthor(String(usersRes.data[0].id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setFieldErrors([]);
    setFormError('');
    try {
      const res = await tasksApi.update(id, payload);
      setTask((prev) => ({ ...prev, ...res.data }));
      setEditOpen(false);
      toast.success(res.message || 'Task updated successfully');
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

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await tasksApi.remove(id);
      toast.success(res.message || 'Task deleted successfully');
      navigate(backTo);
    } catch (err) {
      toast.error(err.message);
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !commentAuthor) return;
    setPostingComment(true);
    try {
      const res = await tasksApi.addComment(id, { user_id: Number(commentAuthor), comment: commentText });
      setComments((prev) => [res.data, ...prev]);
      setCommentText('');
      toast.success('Comment added successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPostingComment(false);
    }
  };

  if (loading) return <Spinner />;
  if (error && !task) return <Banner>{error}</Banner>;
  if (!task) return null;

  const assignee = users.find((u) => u.id === task.assigned_to);

  return (
    <div>
      <Link to={backTo} className="mb-4 inline-flex items-center gap-1.5 font-mono text-xs text-ink-soft no-underline hover:text-ink">
        &larr; {backTo === '/kanban' ? 'Kanban board' : 'All tasks'}
      </Link>

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl">{task.title}</h1>
          <p className="mt-1 text-[13.5px] text-ink-soft">Task #{task.id}</p>
        </div>
        <div className="flex flex-shrink-0 gap-2">
          <button
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-border-strong bg-surface px-3.5 py-2.5 text-[13.5px] font-medium text-ink transition-colors hover:bg-surface-sunken"
            onClick={() => { setFormError(''); setFieldErrors([]); setEditOpen(true); }}
          >
            Edit
          </button>
          <button
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-transparent bg-danger-soft px-3.5 py-2.5 text-[13.5px] font-medium text-danger transition-colors hover:bg-danger-hover"
            onClick={() => setDeleteOpen(true)}
          >
            Delete
          </button>
        </div>
      </div>

      <Banner>{error}</Banner>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="mb-4 rounded-md border border-border bg-surface p-5">
            <h3 className="mb-3.5 text-sm">Description</h3>
            <p className={`m-0 ${task.description ? 'text-ink' : 'text-ink-faint'}`}>
              {task.description || 'No description provided.'}
            </p>
          </div>

          <div className="rounded-md border border-border bg-surface p-5">
            <h3 className="mb-3.5 text-sm">Comments</h3>

            <form onSubmit={handleAddComment} className="mb-4">
              <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-[160px_1fr]">
                <select
                  className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
                <input
                  className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
                  placeholder="Add a comment…"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-transparent bg-accent px-2.5 py-1.5 text-[12.5px] font-medium text-accent-ink transition-colors hover:enabled:bg-accent-hover disabled:cursor-not-allowed disabled:pointer-events-none disabled:opacity-55"
                disabled={postingComment || !commentText.trim()}
              >
                {postingComment ? 'Posting…' : 'Post comment'}
              </button>
            </form>

            {comments.length === 0 ? (
              <p className="text-ink-faint">No comments yet.</p>
            ) : (
              comments.map((c) => (
                <div className="border-b border-border py-3 last:border-b-0" key={c.id}>
                  <div className="mb-1 flex justify-between font-mono text-[11px] text-ink-faint">
                    <span className="font-medium text-ink-soft">{c.author_name}</span>
                    <span>{new Date(c.created_at).toLocaleString()}</span>
                  </div>
                  <div>{c.comment}</div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface p-5">
          <h3 className="mb-3.5 text-sm">Details</h3>
          <div className="flex items-center justify-between border-b border-border py-2.5 text-[13px] last:border-b-0">
            <span className="font-mono text-[11.5px] uppercase text-ink-faint">Status</span>
            <StatusBadge status={task.status} />
          </div>
          <div className="flex items-center justify-between border-b border-border py-2.5 text-[13px] last:border-b-0">
            <span className="font-mono text-[11.5px] uppercase text-ink-faint">Priority</span>
            <PriorityBadge priority={task.priority} />
          </div>
          <div className="flex items-center justify-between border-b border-border py-2.5 text-[13px] last:border-b-0">
            <span className="font-mono text-[11.5px] uppercase text-ink-faint">Assignee</span>
            <span>{assignee?.name || 'Unassigned'}</span>
          </div>
          <div className="flex items-center justify-between border-b border-border py-2.5 text-[13px] last:border-b-0">
            <span className="font-mono text-[11.5px] uppercase text-ink-faint">Due date</span>
            <span>{task.due_date ? task.due_date.slice(0, 10) : '—'}</span>
          </div>
          <div className="flex items-center justify-between border-b border-border py-2.5 text-[13px] last:border-b-0">
            <span className="font-mono text-[11.5px] uppercase text-ink-faint">Created</span>
            <span>{new Date(task.created_at).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 text-[13px]">
            <span className="font-mono text-[11.5px] uppercase text-ink-faint">Updated</span>
            <span>{new Date(task.updated_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {editOpen && (
        <TaskFormModal
          task={task}
          users={users}
          onClose={() => setEditOpen(false)}
          onSubmit={handleUpdate}
          submitting={submitting}
          fieldErrors={fieldErrors}
          formError={formError}
        />
      )}

      {deleteOpen && (
        <ConfirmModal
          title="Delete task"
          message={`Delete "${task.title}"? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteOpen(false)}
          loading={deleting}
        />
      )}
    </div>
  );
}
