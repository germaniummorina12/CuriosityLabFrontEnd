import { useState } from 'react';
import { Field, Input, Select } from '../../components/ui/Field';
import AsyncSelect from '../../components/ui/AsyncSelect';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { contactsApi } from '../../api/contacts';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { loadUserOptions } from '../../config/optionLoaders';

// Wires PUT /contacts/bulk (Admin-only): updates the contactType/value of several
// *existing* contacts for one user in a single request. Unlike the "Manage by user"
// sync panel, it never adds or removes rows — only the ones already on the user.
export default function ContactBulkUpdateForm({ contactTypes, onClose, onSaved }) {
  const toast = useToast();
  const [userId, setUserId] = useState('');
  const [userName, setUserName] = useState('');
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadUser(e) {
    e.preventDefault();
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const result = await contactsApi.getByUser(userId);
      if (!result) {
        setRows([]);
        setUserName('');
      } else {
        setUserName(result.userName);
        setRows(
          result.contacts.map((c) => ({
            id: c.id,
            contactTypeId: contactTypes.find((t) => t.name === c.contactType)?.id ?? contactTypes[0]?.id,
            value: c.value,
          })),
        );
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function updateRow(id, patch) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      const items = rows.map((r) => ({ id: r.id, contactTypeId: Number(r.contactTypeId), value: r.value }));
      await contactsApi.bulkUpdate(userId, items);
      toast.success('Contacts updated');
      onSaved?.();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <Field label="User" hint="Loads the user's existing contacts so you can edit several at once, in one request.">
        <form className="cluster" onSubmit={loadUser}>
          <AsyncSelect loadOptions={loadUserOptions} value={userId} onChange={(e) => setUserId(e.target.value)} required />
          <Button type="submit" variant="secondary" disabled={loading}>
            {loading ? 'Loading…' : 'Load'}
          </Button>
        </form>
      </Field>

      {loading && <Spinner label="Loading contacts" />}

      {rows && (
        <div className="stack">
          {userName && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Editing contacts for {userName}.</p>}

          {rows.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              This user has no contacts yet — there's nothing to bulk-update.
            </p>
          )}

          {rows.map((row) => (
            <div key={row.id} className="cluster" style={{ alignItems: 'flex-start' }}>
              <Select
                value={row.contactTypeId}
                onChange={(e) => updateRow(row.id, { contactTypeId: e.target.value })}
                style={{ flex: '0 0 130px' }}
              >
                {contactTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
              <Input
                value={row.value}
                onChange={(e) => updateRow(row.id, { value: e.target.value })}
                placeholder="Value"
                style={{ flex: 1 }}
              />
            </div>
          ))}
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Close
        </Button>
        <Button variant="primary" onClick={save} disabled={!rows || rows.length === 0 || saving}>
          {saving ? 'Saving…' : 'Save updates'}
        </Button>
      </div>
    </div>
  );
}
