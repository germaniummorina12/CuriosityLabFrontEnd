import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Panel from '../../components/ui/Panel';
import StatTile from '../../components/ui/StatTile';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import RequestLifecycleModal from '../../components/lifecycle/RequestLifecycleModal';
import UserForm from './UserForm';
import UserRolesPanel from './UserRolesPanel';
import UserProfilePanel from './UserProfilePanel';
import UpdateAgeForm from './UpdateAgeForm';
import RestoreUserForm from './RestoreUserForm';
import { usersApi } from '../../api/users';
import { contactTypesApi } from '../../api/contactTypes';
import { extractErrorMessage, http } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { userFilterSpecs } from '../../config/userFilters';
import FilterBar from '../../components/explorer/FilterBar';

function renderContactsOfType(row, needle) {
  const matches = (row.contacts ?? []).filter((c) => c.contactType.toLowerCase().includes(needle));
  if (matches.length === 0) return '—';
  return (
    <div className="line-list">
      {matches.map((c, i) => (
        <span key={i} className="mono">
          {c.value}
        </span>
      ))}
    </div>
  );
}

const LIST_LIFECYCLE_SPEC = {
  title: 'Load this page of users',
  method: 'GET',
  path: '/users/0/10',
  run: () => http.get('/users/0/10'),
  frontendBuild: [
    'UsersPage.jsx → load() — runs on mount, and whenever page or size changes',
    "client.js → http.get('/users/0/10')",
  ],
  backendTrace: [
    'Kestrel receives the connection',
    'ASP.NET routing matches GET /api/v1/users/{page}/{size}',
    'UsersController.cs → GetPaginated(page, size)',
    'MediatR dispatches GetPaginated.Query to its handler',
    'The handler queries users, addresses, contacts and roles via EF Core',
    'PostgreSQL returns the matching rows',
    'The handler maps the rows into the response shape',
  ],
  frontendReceive: ['axios resolves → response.data', 'UsersPage.jsx → load(): setData(response.data)'],
};

const PAGE_SIZES = [10, 20, 50];

export default function UsersPage() {
  const toast = useToast();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [data, setData] = useState({ total: 0, users: [] });
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [stats, setStats] = useState(null);
  const [contactTypes, setContactTypes] = useState([]);

  useEffect(() => {
    contactTypesApi.getAll().catch(() => []).then(setContactTypes);
  }, []);

  useEffect(() => {
    Promise.allSettled([usersApi.getAverageAge(), usersApi.getTotalUserRole()]).then(([avg, totals]) => {
      setStats({
        avgAge: avg.status === 'fulfilled' ? avg.value.avgAge : null,
        users: totals.status === 'fulfilled' ? totals.value.users : null,
        roles: totals.status === 'fulfilled' ? totals.value.roles : null,
      });
    });
  }, []);

  const [panel, setPanel] = useState(null); // { kind: 'create'|'edit'|'roles'|'profile', user? }
  const [pendingDelete, setPendingDelete] = useState(null);
  const [lifecycleOpen, setLifecycleOpen] = useState(false);
  const [lifecycleSpec, setLifecycleSpec] = useState(LIST_LIFECYCLE_SPEC);
  const [filterSpec, setFilterSpec] = useState(null);
  const [filterRows, setFilterRows] = useState(null);
  const [filterTotal, setFilterTotal] = useState(0);
  const [filterRefresh, setFilterRefresh] = useState(0);

  function refreshFilter() {
    setFilterRefresh((t) => t + 1);
  }

  function applyFilter(spec, rows, total) {
    setFilterSpec(spec);
    setFilterRows(rows);
    setFilterTotal(total);
    setSelectedIds([]);
  }

  function clearFilter() {
    setFilterSpec(null);
    setFilterRows(null);
    setFilterTotal(0);
    setSelectedIds([]);
  }

  function runThroughLifecycle(spec, callPromise, { onSuccess, onError }) {
    setLifecycleSpec(spec);
    setLifecycleOpen(true);
    callPromise.then(onSuccess).catch((err) => onError(extractErrorMessage(err)));
  }

  const load = useCallback(() => {
    setLoading(true);
    usersApi
      .getPaginated(page, size)
      .then(setData)
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page, size, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(data.total / size));

  function closePanel() {
    setPanel(null);
  }

  function handleCreate(values) {
    const callPromise = http.post('/users', values);
    closePanel();
    runThroughLifecycle(
      {
        title: `Create ${values.name}`,
        method: 'POST',
        path: '/users',
        run: () => callPromise,
        frontendBuild: [
          'UserForm.jsx → onSubmit(values)',
          'UsersPage.jsx → handleCreate(values)',
          "client.js → http.post('/users', body)",
        ],
        backendTrace: [
          'UsersController.cs → Add(Add.Command command)',
          'Add.CommandValidator checks name, email format and email uniqueness (FluentValidation)',
          'Add.CommandHandler builds a User with a Contact (email) and an Address',
          'ApplicationDbContext.Users.Add(...) → SaveChangesAsync → PostgreSQL',
          'MediatR publishes SendEmailNotification (fire-and-forget welcome email)',
        ],
        frontendReceive: [
          'axios resolves (204 No Content — Add returns nothing on success)',
          'UsersPage.jsx → handleCreate(): toast.success(...), then load()',
        ],
      },
      callPromise,
      {
        onSuccess: () => {
          toast.success(`${values.name} was added`);
          load();
          refreshFilter();
        },
        onError: (message) => toast.error(message),
      },
    );
  }

  function handleEdit(values) {
    const id = panel.user.id;
    // Update.Command carries contacts/addresses too — UserForm pre-loads the
    // user's existing ones (with their real ids) and lets this edit touch them
    // alongside name/age, matching what the API actually supports.
    const body = { id, name: values.name, age: values.age, contacts: values.contacts, addresses: values.addresses };
    const callPromise = http.put(`/users/${id}`, body);
    closePanel();
    runThroughLifecycle(
      {
        title: `Update ${values.name}`,
        method: 'PUT',
        path: `/users/${id}`,
        run: () => callPromise,
        frontendBuild: [
          'UserForm.jsx → onSubmit(values)',
          'UsersPage.jsx → handleEdit(values)',
          `client.js → http.put('/users/${id}', { id, name, age, contacts, addresses })`,
        ],
        backendTrace: [
          'UsersController.cs → Update(Update.Command command)',
          'Update.CommandValidator checks the name is required (FluentValidation)',
          'Update.CommandHandler checks the caller is this user or an Admin (ForbiddenAccessException otherwise)',
          'Loads the user by id via EF Core; matches sent contacts/addresses by id to update, adds any with no id',
          'Sets Name, Age, UpdatedAt, then SaveChangesAsync → PostgreSQL',
        ],
        frontendReceive: [
          'axios resolves (204 No Content — Update returns nothing on success)',
          "UsersPage.jsx → handleEdit(): toast.success('User updated'), then load()",
        ],
      },
      callPromise,
      {
        onSuccess: () => {
          toast.success('User updated');
          load();
          refreshFilter();
        },
        onError: (message) => toast.error(message),
      },
    );
  }

  function handleUpdateAge(values) {
    const id = values.userId;
    const body = { id, age: Number(values.age) };
    const callPromise = http.put(`/users/update-age/${id}`, body);
    closePanel();
    runThroughLifecycle(
      {
        title: `Update age for ${values.userName}`,
        method: 'PUT',
        path: `/users/update-age/${id}`,
        run: () => callPromise,
        frontendBuild: [
          'UpdateAgeForm.jsx → onSubmit(values)',
          'UsersPage.jsx → handleUpdateAge(values)',
          `client.js → http.put('/users/update-age/${id}', { id, age })`,
        ],
        backendTrace: [
          'UsersController.cs → UpdateAge(UpdateAge.Command command)',
          'UpdateAge.CommandHandler loads the user by id via EF Core, throws if missing',
          'Sets Age, UpdatedAt, then SaveChangesAsync → PostgreSQL',
        ],
        frontendReceive: [
          'axios resolves (204 No Content — UpdateAge returns nothing on success)',
          "UsersPage.jsx → handleUpdateAge(): toast.success('Age updated'), then load()",
        ],
      },
      callPromise,
      {
        onSuccess: () => {
          toast.success(`${values.userName}'s age was updated`);
          load();
          refreshFilter();
        },
        onError: (message) => toast.error(message),
      },
    );
  }

  function handleRestore(values) {
    const id = values.userId;
    const body = { id: Number(id) };
    const callPromise = http.put(`/users/restore-user/${id}`, body);
    closePanel();
    runThroughLifecycle(
      {
        title: `Restore user #${id}`,
        method: 'PUT',
        path: `/users/restore-user/${id}`,
        run: () => callPromise,
        frontendBuild: [
          'RestoreUserForm.jsx → onSubmit(values)',
          'UsersPage.jsx → handleRestore(values)',
          `client.js → http.put('/users/restore-user/${id}', { id })`,
        ],
        backendTrace: [
          'UsersController.cs → RestoreUser(RestoreUser.Command command)',
          'RestoreUser.CommandHandler loads the user by id with IgnoreQueryFilters() (so it can find a soft-deleted row)',
          'Sets IsDeleted = false, then SaveChangesAsync → PostgreSQL',
        ],
        frontendReceive: [
          'axios resolves (204 No Content — RestoreUser returns nothing on success)',
          "UsersPage.jsx → handleRestore(): toast.success('User restored'), then load()",
        ],
      },
      callPromise,
      {
        onSuccess: () => {
          toast.success(`User #${id} was restored`);
          load();
          refreshFilter();
        },
        onError: (message) => toast.error(message),
      },
    );
  }

  function confirmDelete() {
    const user = pendingDelete;
    const callPromise = http.delete(`/users/${user.id}`);
    setPendingDelete(null);
    runThroughLifecycle(
      {
        title: `Delete ${user.name}`,
        method: 'DELETE',
        path: `/users/${user.id}`,
        run: () => callPromise,
        frontendBuild: ['UsersPage.jsx → confirmDelete()', `client.js → http.delete('/users/${user.id}')`],
        backendTrace: [
          'UsersController.cs → Delete(int id)',
          'Delete.CommandHandler loads the user by id, throws if missing',
          'Sets IsDeleted = true (a soft delete — the row stays in the database)',
          'SaveChangesAsync → PostgreSQL',
        ],
        frontendReceive: [
          'axios resolves (204 No Content)',
          'UsersPage.jsx → confirmDelete(): toast.success(...), then load()',
        ],
      },
      callPromise,
      {
        onSuccess: () => {
          toast.success(`${user.name} was deleted`);
          load();
          refreshFilter();
        },
        onError: (message) => toast.error(message),
      },
    );
  }

  async function deleteSelected() {
    try {
      await usersApi.bulkDelete(selectedIds);
      toast.success(`${selectedIds.length} user(s) deleted`);
      setSelectedIds([]);
      load();
      refreshFilter();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  function toggleRow(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const columns = [
    {
      key: 'select',
      label: '',
      width: 32,
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(row.id)}
          onChange={() => toggleRow(row.id)}
          aria-label={`Select ${row.name}`}
        />
      ),
    },
    { key: 'id', label: 'Id', render: (row) => <span className="mono">{row.id}</span> },
    { key: 'name', label: 'Name' },
    { key: 'age', label: 'Age', render: (row) => row.age ?? '—' },
    {
      key: 'email',
      label: 'Email',
      render: (row) => renderContactsOfType(row, 'mail'),
    },
    {
      key: 'phone',
      label: 'Phone number',
      render: (row) => renderContactsOfType(row, 'phone'),
    },
    {
      key: 'fax',
      label: 'Fax number',
      render: (row) => renderContactsOfType(row, 'fax'),
    },
    {
      key: 'roles',
      label: 'Roles',
      render: (row) =>
        row.userRoles?.length ? (
          <div className="tag-list">
            {row.userRoles.map((r) => (
              <Badge key={r.name} tone="muted">
                {r.name}
              </Badge>
            ))}
          </div>
        ) : (
          '—'
        ),
    },
    {
      key: 'addresses',
      label: 'Addresses',
      render: (row) =>
        row.addresses?.length ? (
          <div className="line-list">
            {row.addresses.map((a, i) => (
              <span key={i}>{[a.street, a.city, a.postalcode ?? a.postalCode].filter(Boolean).join(', ')}</span>
            ))}
          </div>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Users"
        count={filterSpec ? filterTotal : data.total}
        description="Everyone registered in the system, with their roles, contacts and addresses."
        actions={
          <>
            <Button variant="primary" icon="plus" onClick={() => setPanel({ kind: 'create' })}>
              New user
            </Button>
            <Button variant="secondary" onClick={() => setPanel({ kind: 'update-age' })}>
              Update age
            </Button>
            <Button variant="secondary" onClick={() => setPanel({ kind: 'restore' })}>
              Restore user
            </Button>
            {selectedIds.length > 0 && (
              <Button variant="secondary" icon="trash" onClick={deleteSelected}>
                Delete {selectedIds.length} selected
              </Button>
            )}
          </>
        }
      />

      {stats && (
        <div className="stat-grid">
          <StatTile label="Average age" value={stats.avgAge != null ? stats.avgAge.toFixed(1) : '—'} />
          <StatTile label="Total users" value={stats.users ?? '—'} />
          <StatTile label="Total roles" value={stats.roles ?? '—'} />
        </div>
      )}

      <FilterBar
        specs={userFilterSpecs}
        allLabel="All users"
        activeSpec={filterSpec}
        resultCount={filterSpec ? filterTotal : undefined}
        refreshToken={filterRefresh}
        onApply={applyFilter}
        onClear={clearFilter}
      >
        <Table
          columns={columns}
          rows={filterSpec ? filterRows : data.users}
          loading={filterSpec ? false : loading}
          emptyTitle={filterSpec ? 'No users match this filter' : 'No users yet'}
          emptyHint={filterSpec ? 'Try different filter values.' : 'Create the first one to get started.'}
          actions={(row) => (
            <>
              <Button variant="ghost" icon="pencil" onClick={() => setPanel({ kind: 'edit', user: row })}>
                Edit
              </Button>
              <Button variant="ghost" onClick={() => setPanel({ kind: 'roles', user: row })}>
                Roles
              </Button>
              <Button variant="ghost" onClick={() => setPanel({ kind: 'profile', user: row })}>
                Profile
              </Button>
              <Button variant="ghost" icon="trash" onClick={() => setPendingDelete(row)}>
                Delete
              </Button>
            </>
          )}
        />
      </FilterBar>

      {!filterSpec && (
      <div className="toolbar">
        <div className="pagination">
          <span>
            Page <span className="mono">{page + 1}</span> of <span className="mono">{totalPages}</span>
          </span>
          <Button variant="secondary" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
          >
            Next
          </Button>
        </div>
        <label className="cluster" style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Rows per page
          <select
            className="input"
            style={{ width: 70 }}
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value));
              setPage(0);
            }}
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
      )}

      <div className="lifecycle-trigger">
        <h2 className="section-title">Curious how this page actually talks to the server?</h2>
        <p>
          Step through one real request to this page's data — from the browser building it, through the network,
          into the API's validation and database layers, and back — the way a debugger would show it to you.
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setLifecycleSpec(LIST_LIFECYCLE_SPEC);
            setLifecycleOpen(true);
          }}
        >
          Watch a request happen
        </Button>
      </div>

      <Panel
        open={panel?.kind === 'create'}
        title="New user"
        subtitle="Creates a user with a primary email and home address."
        onClose={closePanel}
      >
        {panel?.kind === 'create' && <UserForm mode="create" onSubmit={handleCreate} onCancel={closePanel} />}
      </Panel>

      <Panel
        open={panel?.kind === 'edit'}
        title="Edit user"
        subtitle={panel?.user ? `#${panel.user.id} · ${panel.user.name}` : ''}
        onClose={closePanel}
        width={520}
      >
        {panel?.kind === 'edit' && (
          <UserForm
            mode="edit"
            initialValues={{ userId: panel.user.id, name: panel.user.name, age: panel.user.age ?? '' }}
            contactTypes={contactTypes}
            onSubmit={handleEdit}
            onCancel={closePanel}
          />
        )}
      </Panel>

      <Panel
        open={panel?.kind === 'update-age'}
        title="Update age"
        subtitle="Sets a user's age without changing their name."
        onClose={closePanel}
      >
        {panel?.kind === 'update-age' && <UpdateAgeForm onSubmit={handleUpdateAge} onCancel={closePanel} />}
      </Panel>

      <Panel
        open={panel?.kind === 'restore'}
        title="Restore a deleted user"
        subtitle="Brings back a previously deleted user by id."
        onClose={closePanel}
      >
        {panel?.kind === 'restore' && <RestoreUserForm onSubmit={handleRestore} onCancel={closePanel} />}
      </Panel>

      <Panel
        open={panel?.kind === 'roles'}
        title="Manage roles"
        subtitle={panel?.user ? `#${panel.user.id} · ${panel.user.name}` : ''}
        onClose={closePanel}
      >
        {panel?.kind === 'roles' && (
          <UserRolesPanel
            user={panel.user}
            onClose={closePanel}
            onSaved={() => {
              closePanel();
              load();
              refreshFilter();
            }}
          />
        )}
      </Panel>

      <Panel
        open={panel?.kind === 'profile'}
        title="User profile"
        subtitle={panel?.user ? `#${panel.user.id} · ${panel.user.name}` : ''}
        onClose={closePanel}
      >
        {panel?.kind === 'profile' && <UserProfilePanel userId={panel.user.id} />}
      </Panel>

      <RequestLifecycleModal open={lifecycleOpen} onClose={() => setLifecycleOpen(false)} spec={lifecycleSpec} />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this user?"
        description={pendingDelete ? `${pendingDelete.name} will be soft-deleted and can be restored later by id.` : ''}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
