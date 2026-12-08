import { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Panel from '../../components/ui/Panel';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FilterBar from '../../components/explorer/FilterBar';
import AutoResultTable from '../../components/explorer/AutoResultTable';
import AddressForm from './AddressForm';
import RestoreAddressForm from './RestoreAddressForm';
import { addressesApi } from '../../api/addresses';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { addressReportSpecs } from '../../config/addressQueries';
import { addressFilterSpecs } from '../../config/addressFilters';

export default function AddressesPage() {
  const toast = useToast();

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
  }

  function clearFilter() {
    setFilterSpec(null);
    setFilterRows(null);
    setFilterTotal(0);
  }

  const [panel, setPanel] = useState(null); // 'create' | 'edit'
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function closePanel() {
    setPanel(null);
    setEditing(null);
    setFormError('');
  }

  async function handleCreate(values) {
    setSaving(true);
    setFormError('');
    try {
      await addressesApi.create(values.userId, {
        city: values.city,
        street: values.street,
        postalCode: values.postalCode,
      });
      toast.success('Address added');
      closePanel();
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
      await addressesApi.update(editing.id, { city: values.city, street: values.street, postalCode: values.postalCode });
      toast.success('Address updated');
      closePanel();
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
      await addressesApi.remove(pendingDelete.id);
      toast.success('Address deleted');
      setPendingDelete(null);
      refreshFilter();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  async function handleRestore(values) {
    try {
      await addressesApi.restore(values.addressId);
      toast.success(`Address #${values.addressId} was restored`);
      closePanel();
      refreshFilter();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Addresses"
        count={filterSpec ? filterTotal : undefined}
        description="Postal addresses linked to users. Some lookups don't expose an address id, so edit/delete only appear on rows that have one — filter by city, street or date range to get those."
        actions={
          <>
            <Button variant="primary" icon="plus" onClick={() => setPanel('create')}>
              New address
            </Button>
            <Button variant="secondary" onClick={() => setPanel('restore')}>
              Restore address
            </Button>
          </>
        }
      />

      <FilterBar
        specs={addressFilterSpecs}
        allLabel="Pick a filter to search addresses"
        activeSpec={filterSpec}
        resultCount={filterSpec ? filterTotal : undefined}
        refreshToken={filterRefresh}
        onApply={applyFilter}
        onClear={clearFilter}
      >
        {filterSpec && (
          <Table
            columns={[
              { key: 'id', label: 'Id', render: (r) => <span className="mono">{r.id ?? '—'}</span> },
              { key: 'city', label: 'City' },
              { key: 'street', label: 'Street' },
              { key: 'postalCode', label: 'Postal code', render: (r) => <span className="mono">{r.postalCode}</span> },
            ]}
            rows={filterRows}
            emptyTitle="No addresses matched that filter"
            actions={(row) =>
              row.id != null ? (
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
              ) : null
            }
          />
        )}
      </FilterBar>

      {addressReportSpecs.map((spec) => (
        <AutoResultTable key={spec.id} spec={spec} />
      ))}

      <Panel
        open={panel === 'restore'}
        title="Restore a deleted address"
        subtitle="Brings back a previously deleted address by id."
        onClose={closePanel}
      >
        {panel === 'restore' && <RestoreAddressForm onSubmit={handleRestore} onCancel={closePanel} />}
      </Panel>

      <Panel open={panel === 'create'} title="New address" onClose={closePanel}>
        {panel === 'create' && <AddressForm mode="create" onSubmit={handleCreate} onCancel={closePanel} submitting={saving} error={formError} />}
      </Panel>

      <Panel open={panel === 'edit'} title="Edit address" subtitle={editing ? `#${editing.id}` : ''} onClose={closePanel}>
        {panel === 'edit' && editing && (
          <AddressForm
            mode="edit"
            initialValues={{ city: editing.city, street: editing.street, postalCode: editing.postalCode }}
            onSubmit={handleEdit}
            onCancel={closePanel}
            submitting={saving}
            error={formError}
          />
        )}
      </Panel>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this address?"
        description={pendingDelete ? `${pendingDelete.street}, ${pendingDelete.city}` : ''}
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
