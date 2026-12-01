import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import StatTile from '../../components/ui/StatTile';
import Panel from '../../components/ui/Panel';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { Field, Input } from '../../components/ui/Field';
import { rolesApi } from '../../api/roles';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { loadRoleOptions } from '../../config/optionLoaders';
import RoleAssignmentForm from './RoleAssignmentForm';
import NewRoleForm from './NewRoleForm';

export default function RolesPage() {
  const toast = useToast();
  const [overview, setOverview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignMode, setAssignMode] = useState(null); // 'assign' | 'remove' | null

  const [panel, setPanel] = useState(null); // 'create' | null
  const [search, setSearch] = useState('');

  const [editRole, setEditRole] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.allSettled([
      loadRoleOptions(), // resolves { value: id, label: name } for every role
      rolesApi.getUserCountsPerRole(),
      rolesApi.getRolesWithNoUsers(),
      rolesApi.getAgeStatsPerRole(),
    ]).then(([roleOptions, counts, noUsers, ageStats]) => {
      const idsAndNames = roleOptions.status === 'fulfilled' ? roleOptions.value : [];
      const countByName = new Map((counts.status === 'fulfilled' ? counts.value : []).map((c) => [c.role, c.user]));
      const noUserSet = new Set((noUsers.status === 'fulfilled' ? noUsers.value : []).map((r) => r.role));
      const statsByName = new Map((ageStats.status === 'fulfilled' ? ageStats.value : []).map((s) => [s.role, s]));

      setOverview(
        idsAndNames.map(({ value: id, label: name }) => ({
          id,
          name,
          users: countByName.get(name) ?? 0,
          hasNoUsers: noUserSet.has(name),
          stats: statsByName.get(name),
        })),
      );
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function closePanel() {
    setPanel(null);
  }

  async function handleCreate(name) {
    try {
      await rolesApi.create(name);
      toast.success(`Role "${name}" created`);
      closePanel();
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  async function saveEdit(e) {
    e.preventDefault();
    setSaving(true);
    setEditError('');
    try {
      await rolesApi.update(editRole.id, editValue.trim());
      toast.success('Role renamed');
      setEditRole(null);
      load();
    } catch (err) {
      setEditError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await rolesApi.remove(pendingDelete.id);
      toast.success(`Role "${pendingDelete.name}" deleted`);
      setPendingDelete(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  async function handleAssign(values) {
    try {
      await rolesApi.assignUserToRole(values.roleId, values.userId);
      toast.success('Role assigned');
      setAssignMode(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  async function handleRemove(values) {
    try {
      await rolesApi.removeUserFromRole(values.userId, values.roleId);
      toast.success('Role removed');
      setAssignMode(null);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  const visibleRoles = overview.filter((r) => r.name.toLowerCase().includes(search.trim().toLowerCase()));

  const columns = [
    { key: 'id', label: 'Id', render: (r) => <span className="mono">{r.id ?? '—'}</span> },
    { key: 'name', label: 'Role' },
    { key: 'users', label: 'Users' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (row.hasNoUsers ? <Badge tone="accent">No users</Badge> : <Badge tone="muted">Active</Badge>),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Roles"
        count={overview.length}
        description="Manage roles and see who holds each one."
        actions={
          <>
            <Button variant="primary" icon="plus" onClick={() => setPanel('create')}>
              New role
            </Button>
            <Button variant="secondary" onClick={() => setAssignMode('assign')}>
              Assign role
            </Button>
            <Button variant="secondary" onClick={() => setAssignMode('remove')}>
              Remove role
            </Button>
          </>
        }
      />

      {overview.some((r) => r.stats?.minAgeUser != null) && (
        <div className="stat-grid">
          {overview
            .filter((r) => r.stats?.minAgeUser != null)
            .map((r) => (
              <StatTile
                key={r.name}
                label={`${r.name} age range`}
                value={`${r.stats.minAgeUser}–${r.stats.maxAgeUser}`}
                hint={`avg ${r.stats.avgAgeUser.toFixed(1)}`}
              />
            ))}
        </div>
      )}

      <div className="filter-bar">
        <div className="filter-bar__field">
          <label htmlFor="role-search">Search by name</label>
          <Input id="role-search" placeholder="e.g. admin" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <Table
        columns={columns}
        rows={visibleRoles}
        rowKey={(r) => r.name}
        loading={loading}
        emptyTitle={search ? 'No roles matched that search' : 'No roles yet'}
        actions={(row) => (
          <>
            <Button
              variant="ghost"
              icon="pencil"
              onClick={() => {
                setEditRole(row);
                setEditValue(row.name);
                setEditError('');
              }}
            >
              Edit
            </Button>
            <Button variant="ghost" icon="trash" onClick={() => setPendingDelete(row)}>
              Delete
            </Button>
          </>
        )}
      />

      <Panel open={panel === 'create'} title="New role" onClose={closePanel}>
        {panel === 'create' && <NewRoleForm onSubmit={handleCreate} onCancel={closePanel} />}
      </Panel>

      <Panel open={!!editRole} title="Rename role" subtitle={editRole ? `#${editRole.id}` : ''} onClose={() => setEditRole(null)}>
        {editRole && (
          <form className="stack" onSubmit={saveEdit}>
            {editError && <p className="form-error">{editError}</p>}
            <Field label="Name" required>
              <Input value={editValue} onChange={(e) => setEditValue(e.target.value)} required />
            </Field>
            <div className="form-actions">
              <Button variant="secondary" type="button" onClick={() => setEditRole(null)} disabled={saving}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        )}
      </Panel>

      <Panel
        open={assignMode === 'assign'}
        title="Assign a user to a role"
        subtitle="Adds one role to one user, without touching their other roles."
        onClose={() => setAssignMode(null)}
      >
        {assignMode === 'assign' && (
          <RoleAssignmentForm mode="assign" onSubmit={handleAssign} onCancel={() => setAssignMode(null)} />
        )}
      </Panel>

      <Panel
        open={assignMode === 'remove'}
        title="Remove a user from a role"
        subtitle="Removes one role from one user."
        onClose={() => setAssignMode(null)}
      >
        {assignMode === 'remove' && (
          <RoleAssignmentForm mode="remove" onSubmit={handleRemove} onCancel={() => setAssignMode(null)} />
        )}
      </Panel>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this role?"
        description={pendingDelete ? `"${pendingDelete.name}" will be removed.` : ''}
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
