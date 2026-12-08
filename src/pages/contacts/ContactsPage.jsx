import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Panel from '../../components/ui/Panel';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FilterBar from '../../components/explorer/FilterBar';
import ContactForm from './ContactForm';
import ContactSyncPanel from './ContactSyncPanel';
import ContactBulkUpdateForm from './ContactBulkUpdateForm';
import { contactsApi } from '../../api/contacts';
import { contactTypesApi } from '../../api/contactTypes';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { contactFilterSpecs } from '../../config/contactFilters';

const PAGE_SIZES = [10, 20, 50];

export default function ContactsPage() {
  const toast = useToast();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [data, setData] = useState({ total: 0, contacts: [] });
  const [contactTypes, setContactTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [panel, setPanel] = useState(null); // 'create' | 'edit' | 'sync'
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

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

  function toggleRow(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function deleteSelected() {
    try {
      await contactsApi.bulkDelete(selectedIds);
      toast.success(`${selectedIds.length} contact(s) deleted`);
      setSelectedIds([]);
      load();
      refreshFilter();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([contactsApi.getAll(page, size), contactTypesApi.getAll()])
      .then(([c, t]) => {
        setData(c);
        setContactTypes(t);
      })
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page, size, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(data.total / size));

  function closePanel() {
    setPanel(null);
    setEditing(null);
    setFormError('');
  }

  async function handleCreate(values) {
    setSaving(true);
    setFormError('');
    try {
      await contactsApi.create(values.userId, { contactTypeId: values.contactTypeId, value: values.value });
      toast.success('Contact added');
      closePanel();
      load();
      refreshFilter();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(values) {
    setSaving(true);
    setFormError('');
    try {
      await contactsApi.update(editing.id, { contactTypeId: values.contactTypeId, value: values.value });
      toast.success('Contact updated');
      closePanel();
      load();
      refreshFilter();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await contactsApi.remove(pendingDelete.id);
      toast.success('Contact deleted');
      setPendingDelete(null);
      setSelectedIds((prev) => prev.filter((id) => id !== pendingDelete.id));
      load();
      refreshFilter();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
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
          aria-label={`Select contact #${row.id}`}
        />
      ),
    },
    { key: 'id', label: 'Id', render: (r) => <span className="mono">{r.id}</span> },
    { key: 'userName', label: 'User' },
    { key: 'contactType', label: 'Type' },
    { key: 'value', label: 'Value', render: (r) => <span className="mono">{r.value}</span> },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Contacts"
        count={filterSpec ? filterTotal : data.total}
        description="Email, phone and fax entries linked to users."
        actions={
          <>
            <Button variant="primary" icon="plus" onClick={() => setPanel('create')}>
              New contact
            </Button>
            <Button variant="secondary" onClick={() => setPanel('sync')}>
              Manage by user
            </Button>
            <Button variant="secondary" onClick={() => setPanel('bulk-update')}>
              Bulk update by user
            </Button>
            {selectedIds.length > 0 && (
              <Button variant="secondary" icon="trash" onClick={deleteSelected}>
                Delete {selectedIds.length} selected
              </Button>
            )}
          </>
        }
      />

      <FilterBar
        specs={contactFilterSpecs}
        allLabel="All contacts"
        activeSpec={filterSpec}
        resultCount={filterSpec ? filterTotal : undefined}
        refreshToken={filterRefresh}
        onApply={applyFilter}
        onClear={clearFilter}
      >
        <Table
          columns={columns}
          rows={filterSpec ? filterRows : data.contacts}
          loading={filterSpec ? false : loading}
          emptyTitle={filterSpec ? 'No contacts match this filter' : 'No contacts yet'}
          actions={(row) => (
            <>
              <Button
                variant="ghost"
                icon="pencil"
                onClick={() => {
                  setEditing(row);
                  setPanel('edit');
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

      <Panel open={panel === 'create'} title="New contact" onClose={closePanel}>
        {panel === 'create' && contactTypes.length > 0 && (
          <ContactForm
            mode="create"
            contactTypes={contactTypes}
            onSubmit={handleCreate}
            onCancel={closePanel}
            submitting={saving}
            error={formError}
          />
        )}
      </Panel>

      <Panel open={panel === 'edit'} title="Edit contact" subtitle={editing ? `#${editing.id} · ${editing.userName}` : ''} onClose={closePanel}>
        {panel === 'edit' && editing && (
          <ContactForm
            mode="edit"
            contactTypes={contactTypes}
            initialValues={{ contactTypeId: contactTypes.find((t) => t.name === editing.contactType)?.id, value: editing.value }}
            onSubmit={handleEdit}
            onCancel={closePanel}
            submitting={saving}
            error={formError}
          />
        )}
      </Panel>

      <Panel open={panel === 'sync'} title="Manage contacts for a user" subtitle="Add, edit and remove in one save." onClose={closePanel} width={480}>
        {panel === 'sync' && (
          <ContactSyncPanel
            contactTypes={contactTypes}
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
        open={panel === 'bulk-update'}
        title="Bulk update contacts for a user"
        subtitle="Edits existing contacts only, in one request — nothing is added or removed."
        onClose={closePanel}
        width={480}
      >
        {panel === 'bulk-update' && (
          <ContactBulkUpdateForm
            contactTypes={contactTypes}
            onClose={closePanel}
            onSaved={() => {
              closePanel();
              load();
              refreshFilter();
            }}
          />
        )}
      </Panel>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this contact?"
        description={pendingDelete ? `${pendingDelete.contactType} · ${pendingDelete.value}` : ''}
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
