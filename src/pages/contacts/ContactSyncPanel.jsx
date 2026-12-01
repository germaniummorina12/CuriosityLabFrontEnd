import { useState } from 'react';
import { Field, Input, Select } from '../../components/ui/Field';
import AsyncSelect from '../../components/ui/AsyncSelect';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import Spinner from '../../components/ui/Spinner';
import { contactsApi } from '../../api/contacts';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { loadUserOptions } from '../../config/optionLoaders';

let tempKey = -1;

export default function ContactSyncPanel({ contactTypes, onClose, onSaved }) {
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
        setRows(result.contacts.map((c) => ({ key: c.id, id: c.id, contactTypeId: contactTypes[0]?.id, value: c.value })));
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function addRow() {
    setRows((prev) => [...prev, { key: tempKey--, id: null, contactTypeId: contactTypes[0]?.id ?? '', value: '' }]);
  }

  function updateRow(key, patch) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function removeRow(key) {
    setRows((prev) => prev.filter((r) => r.key !== key));
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      const contacts = rows.map((r) => ({ id: r.id, contactTypeId: Number(r.contactTypeId), value: r.value }));
      await contactsApi.syncForUser(userId, contacts);
      toast.success('Contacts saved');
      onSaved?.();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <Field label="User" hint="Load the user's current contacts, then add, edit or remove rows below.">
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

          {rows.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No contacts yet. Add one below.</p>}

          {rows.map((row) => (
            <div key={row.key} className="cluster" style={{ alignItems: 'flex-start' }}>
              <Select
                value={row.contactTypeId}
                onChange={(e) => updateRow(row.key, { contactTypeId: e.target.value })}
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
                onChange={(e) => updateRow(row.key, { value: e.target.value })}
                placeholder="Value"
                style={{ flex: 1 }}
              />
              <button type="button" className="icon-btn" onClick={() => removeRow(row.key)} aria-label="Remove row">
                <Icon name="trash" />
              </button>
            </div>
          ))}

          <Button variant="secondary" icon="plus" onClick={addRow} style={{ alignSelf: 'flex-start' }}>
            Add contact
          </Button>
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Close
        </Button>
        <Button variant="primary" onClick={save} disabled={!rows || saving}>
          {saving ? 'Saving…' : 'Save contacts'}
        </Button>
      </div>
    </div>
  );
}
