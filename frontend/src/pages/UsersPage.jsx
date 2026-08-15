import { useEffect, useMemo, useState } from 'react';
import { usersApi } from '../api/users';
import { externalApi } from '../api/external';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import Banner from '../components/Banner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import UserFormModal from '../components/UserFormModal';
import ConfirmModal from '../components/ConfirmModal';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';

const ROLES = ['member', 'manager', 'admin'];
const ROLE_OPTIONS = ROLES.map((r) => ({ value: r, label: r }));

export default function UsersPage() {
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [role, setRole] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebounce(searchInput);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState([]);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [externalOpen, setExternalOpen] = useState(false);
  const [externalUsers, setExternalUsers] = useState([]);
  const [externalLoading, setExternalLoading] = useState(false);
  const [externalError, setExternalError] = useState('');
  const [importingEmail, setImportingEmail] = useState(null);

  useEffect(() => {
    setPage(1);
  }, [role, search]);

  const refetch = () => {
    setLoading(true);
    setError('');
    return usersApi
      .list({ role, search, page, limit: 10 })
      .then((res) => {
        setUsers(res.data);
        setPagination(res.meta?.pagination);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, search, page]);

  const existingEmails = useMemo(() => new Set(users.map((u) => u.email)), [users]);

  const openCreate = () => {
    setEditingUser(null);
    setFieldErrors([]);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setFieldErrors([]);
    setFormError('');
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await usersApi.remove(deleteTarget.id);

      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setPagination((prev) => {
        if (!prev) return prev;
        const newTotal = prev.total - 1;
        return { ...prev, total: newTotal, totalPages: Math.max(Math.ceil(newTotal / 10), 1) };
      });

      toast.success(res.message || 'User deleted successfully');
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
      if (editingUser) {
        const res = await usersApi.update(editingUser.id, payload);
        setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? { ...u, ...res.data } : u)));
        toast.success(res.message || 'User updated successfully');
      } else {
        const res = await usersApi.create(payload);
        setPage(1);
        await refetch();
        toast.success(res.message || 'User created successfully');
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

  const openExternalDirectory = async () => {
    setExternalOpen(true);
    if (externalUsers.length) return;
    setExternalLoading(true);
    setExternalError('');
    try {
      const res = await externalApi.listUsers();
      setExternalUsers(res.data);
    } catch (err) {
      setExternalError(err.message);
      toast.error(err.message);
    } finally {
      setExternalLoading(false);
    }
  };

  const handleImport = async (extUser) => {
    setImportingEmail(extUser.email);
    try {
      const res = await usersApi.create({ name: extUser.name, email: extUser.email, role: 'member' });
      await refetch();
      toast.success(res.message || `${extUser.name} added successfully`);
    } catch (err) {
      setExternalError(err.message);
      toast.error(err.message);
    } finally {
      setImportingEmail(null);
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (u) => <span className="font-medium">{u.name}</span> },
    { key: 'email', label: 'Email', render: (u) => <span className="font-mono text-xs text-ink-faint">{u.email}</span> },
    { key: 'role', label: 'Role', render: (u) => <span className="capitalize">{u.role}</span> },
    { key: 'created_at', label: 'Joined', render: (u) => <span className="font-mono text-xs text-ink-faint">{new Date(u.created_at).toLocaleDateString()}</span> },
    {
      key: 'actions',
      label: '',
      render: (u) => (
        <div className="flex justify-end gap-1.5">
          <Button variant="secondary" size="sm" onClick={() => openEdit(u)}>Edit</Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteTarget(u)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl">Users</h1>
          <p className="mt-1 text-[13.5px] text-ink-soft">{pagination ? `${pagination.total} people` : 'Loading…'}</p>
        </div>
        <div className="flex flex-shrink-0 flex-wrap gap-2">
          <Button variant="secondary" onClick={openExternalDirectory}>Import from external directory</Button>
          <Button onClick={openCreate}>+ New user</Button>
        </div>
      </div>

      {externalOpen && (
        <div className="mb-[18px] rounded-md border border-border bg-surface p-5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-sm">External directory</h3>
            <Button variant="ghost" size="sm" onClick={() => setExternalOpen(false)}>Close</Button>
          </div>
          <p className="mb-3 mt-0 text-[12.5px] text-ink-faint">
            Fetched live from a public directory API (jsonplaceholder.typicode.com/users).
          </p>
          <Banner>{externalError}</Banner>
          {externalLoading ? (
            <Spinner />
          ) : (
            externalUsers.map((eu) => {
              const already = existingEmails.has(eu.email);
              return (
                <div className="flex items-center justify-between gap-3 border-b border-border py-2.5 last:border-b-0" key={eu.email}>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-medium">{eu.name}</span>
                    <span className="font-mono text-[11.5px] text-ink-faint">{eu.email} {eu.company ? `· ${eu.company}` : ''}</span>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={already || importingEmail === eu.email}
                    onClick={() => handleImport(eu)}
                  >
                    {already ? 'Already added' : importingEmail === eu.email ? 'Adding…' : 'Add as user'}
                  </Button>
                </div>
              );
            })
          )}
        </div>
      )}

      <div className="mb-[18px] flex flex-wrap items-center gap-2.5">
        <div className="relative flex-[1_1_220px] [&_input]:pl-[30px]">
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-ink-faint">?</span>
          <input
            className="w-full rounded-sm border border-border-strong bg-surface px-2.5 py-2 text-[13.5px] focus:border-accent focus:outline-none"
            placeholder="Search name or email…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <Select wrapperClassName="!mb-0 w-[150px]" value={role} onChange={(e) => setRole(e.target.value)} placeholder="All roles" options={ROLE_OPTIONS} />
      </div>

      <Banner>{error}</Banner>

      <div className="overflow-x-auto rounded-md border border-border bg-surface lg:overflow-hidden">
        {loading ? (
          <Spinner />
        ) : users.length === 0 ? (
          <EmptyState
            title="No users match these filters"
            description="Try clearing a filter, or add the first team member."
            action={<Button size="sm" onClick={openCreate}>+ New user</Button>}
          />
        ) : (
          <div className="min-w-[640px] lg:min-w-0">
            <Table columns={columns} rows={users} />
          </div>
        )}
        {!loading && users.length > 0 && <Pagination pagination={pagination} onPageChange={setPage} />}
      </div>

      {modalOpen && (
        <UserFormModal
          user={editingUser}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
          submitting={submitting}
          fieldErrors={fieldErrors}
          formError={formError}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete user"
          message={`Delete ${deleteTarget.name}? Their tasks will become unassigned.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
