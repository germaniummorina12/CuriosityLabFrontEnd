import { useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import Table from '../../components/ui/Table';
import { contactTypesApi } from '../../api/contactTypes';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function ContactTypesPage() {
  const toast = useToast();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contactTypesApi
      .getAll()
      .then(setTypes)
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <div className="page">
      <PageHeader
        title="Contact types"
        count={types.length}
        description="The fixed set of contact kinds the API recognizes. This list is read-only — there's no endpoint to add or change a type."
      />

      <Table
        columns={[
          { key: 'id', label: 'Id', render: (r) => <span className="mono">{r.id}</span> },
          { key: 'name', label: 'Name' },
        ]}
        rows={types}
        loading={loading}
        emptyTitle="No contact types"
      />
    </div>
  );
}
