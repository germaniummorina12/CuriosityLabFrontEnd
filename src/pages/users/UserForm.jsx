import { useEffect, useState } from 'react';
import { Field, Input, Select } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import Spinner from '../../components/ui/Spinner';
import { contactsApi } from '../../api/contacts';
import { addressesApi } from '../../api/addresses';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const CREATE_DEFAULTS = { name: '', email: '', age: '', city: '', street: '', postalCode: '' };
const EDIT_DEFAULTS = { name: '', age: '' };

let tempKey = -1;

// Edit mode wires PUT /users/{id} (Update.Command), which can update the user's
// name/age *and* edit or add contacts/addresses in the same request — matched by
// contactId/addressId (null = new row). It can't remove a row, so removing an
// existing one calls the real delete endpoint (contactsApi.remove / addressesApi.remove)
// immediately instead.
export default function UserForm({ mode, initialValues, contactTypes, onSubmit, onCancel, submitting, error }) {
  const toast = useToast();
  const [values, setValues] = useState(() => ({
    ...(mode === 'create' ? CREATE_DEFAULTS : EDIT_DEFAULTS),
    ...initialValues,
  }));
  const [contacts, setContacts] = useState(null);
  const [addresses, setAddresses] = useState(null);
  const [detailsError, setDetailsError] = useState('');

  useEffect(() => {
    if (mode !== 'edit' || !initialValues?.userId) return;
    let active = true;
    Promise.all([
      contactsApi.getByUser(initialValues.userId),
      addressesApi.getByUserId(initialValues.userId, 0, 1000),
    ])
      .then(([contactResult, addressResult]) => {
        if (!active) return;
        setContacts(
          (contactResult?.contacts ?? []).map((c) => ({
            key: c.id,
            contactId: c.id,
            contactTypeId: contactTypes.find((t) => t.name === c.contactType)?.id ?? contactTypes[0]?.id ?? '',
            value: c.value,
          })),
        );
        setAddresses(
          addressResult.addresses.map((a) => ({
            key: a.id,
            addressId: a.id,
            city: a.city,
            street: a.street,
            postalCode: a.postalCode,
          })),
        );
      })
      .catch((err) => active && setDetailsError(extractErrorMessage(err)));
    return () => {
      active = false;
    };
  }, [mode, initialValues?.userId, contactTypes]);

  function set(key, v) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

  function updateContact(key, patch) {
    setContacts((prev) => prev.map((c) => (c.key === key ? { ...c, ...patch } : c)));
  }

  function addContact() {
    setContacts((prev) => [...prev, { key: tempKey--, contactId: null, contactTypeId: contactTypes[0]?.id ?? '', value: '' }]);
  }

  async function removeContact(row) {
    if (row.contactId == null) {
      setContacts((prev) => prev.filter((c) => c.key !== row.key));
      return;
    }
    try {
      await contactsApi.remove(row.contactId);
      setContacts((prev) => prev.filter((c) => c.key !== row.key));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  function updateAddress(key, patch) {
    setAddresses((prev) => prev.map((a) => (a.key === key ? { ...a, ...patch } : a)));
  }

  function addAddress() {
    setAddresses((prev) => [...prev, { key: tempKey--, addressId: null, city: '', street: '', postalCode: '' }]);
  }

  async function removeAddress(row) {
    if (row.addressId == null) {
      setAddresses((prev) => prev.filter((a) => a.key !== row.key));
      return;
    }
    try {
      await addressesApi.remove(row.addressId);
      setAddresses((prev) => prev.filter((a) => a.key !== row.key));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  const detailsLoading = mode === 'edit' && (contacts === null || addresses === null) && !detailsError;

  function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...values, age: values.age === '' ? null : Number(values.age) };
    if (mode === 'edit') {
      payload.contacts = (contacts ?? []).map((c) => ({
        contactId: c.contactId,
        contactTypeId: Number(c.contactTypeId),
        value: c.value,
      }));
      payload.addresses = (addresses ?? []).map((a) => ({
        addressId: a.addressId,
        city: a.city,
        street: a.street,
        postalCode: a.postalCode,
      }));
    }
    onSubmit(payload);
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      {error && <p className="form-error">{error}</p>}

      <Field label="Name" required>
        <Input value={values.name} onChange={(e) => set('name', e.target.value)} required />
      </Field>

      {mode === 'create' && (
        <Field label="Email" required hint="Used as the user's primary contact.">
          <Input type="email" value={values.email} onChange={(e) => set('email', e.target.value)} required />
        </Field>
      )}

      <Field label="Age" hint="Optional.">
        <Input type="number" min="0" value={values.age} onChange={(e) => set('age', e.target.value)} />
      </Field>

      {mode === 'create' && (
        <fieldset className="field-group">
          <legend>Home address</legend>
          <Field label="City" required>
            <Input value={values.city} onChange={(e) => set('city', e.target.value)} required />
          </Field>
          <Field label="Street" required>
            <Input value={values.street} onChange={(e) => set('street', e.target.value)} required />
          </Field>
          <Field label="Postal code" required>
            <Input value={values.postalCode} onChange={(e) => set('postalCode', e.target.value)} required />
          </Field>
        </fieldset>
      )}

      {mode === 'edit' && (
        <>
          {detailsError && <p className="form-error">{detailsError}</p>}
          {detailsLoading && <Spinner label="Loading contacts and addresses" />}

          {contacts && (
            <div className="stack" style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-4)' }}>
              <p className="field__label">Contacts</p>
              {contacts.length === 0 && (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No contacts yet. Add one below.</p>
              )}
              {contacts.map((row) => (
                <div key={row.key} className="cluster" style={{ alignItems: 'flex-start' }}>
                  <Select
                    value={row.contactTypeId}
                    onChange={(e) => updateContact(row.key, { contactTypeId: e.target.value })}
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
                    onChange={(e) => updateContact(row.key, { value: e.target.value })}
                    placeholder="Value"
                    style={{ flex: 1 }}
                  />
                  <button type="button" className="icon-btn" onClick={() => removeContact(row)} aria-label="Remove contact">
                    <Icon name="trash" />
                  </button>
                </div>
              ))}
              <Button variant="secondary" icon="plus" type="button" onClick={addContact} style={{ alignSelf: 'flex-start' }}>
                Add contact
              </Button>
            </div>
          )}

          {addresses && (
            <div className="stack" style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-4)' }}>
              <p className="field__label">Addresses</p>
              {addresses.length === 0 && (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No addresses yet. Add one below.</p>
              )}
              {addresses.map((row) => (
                <div key={row.key} className="cluster" style={{ alignItems: 'flex-start' }}>
                  <Input
                    value={row.city}
                    onChange={(e) => updateAddress(row.key, { city: e.target.value })}
                    placeholder="City"
                    style={{ flex: 1 }}
                  />
                  <Input
                    value={row.street}
                    onChange={(e) => updateAddress(row.key, { street: e.target.value })}
                    placeholder="Street"
                    style={{ flex: 1 }}
                  />
                  <Input
                    value={row.postalCode}
                    onChange={(e) => updateAddress(row.key, { postalCode: e.target.value })}
                    placeholder="Postal code"
                    style={{ flex: '0 0 120px' }}
                  />
                  <button type="button" className="icon-btn" onClick={() => removeAddress(row)} aria-label="Remove address">
                    <Icon name="trash" />
                  </button>
                </div>
              ))}
              <Button variant="secondary" icon="plus" type="button" onClick={addAddress} style={{ alignSelf: 'flex-start' }}>
                Add address
              </Button>
            </div>
          )}
        </>
      )}

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={submitting || detailsLoading}>
          {submitting ? 'Saving…' : mode === 'create' ? 'Create user' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
