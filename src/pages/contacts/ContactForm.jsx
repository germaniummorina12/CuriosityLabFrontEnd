import { useState } from 'react';
import { Field, Input, Select } from '../../components/ui/Field';
import AsyncSelect from '../../components/ui/AsyncSelect';
import Button from '../../components/ui/Button';
import { loadUserOptions } from '../../config/optionLoaders';

export default function ContactForm({ mode, contactTypes, initialValues, onSubmit, onCancel, submitting, error }) {
  const [values, setValues] = useState(() => ({
    userId: '',
    contactTypeId: contactTypes[0]?.id ?? '',
    value: '',
    ...initialValues,
  }));

  function set(key, v) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({ ...values, contactTypeId: Number(values.contactTypeId) });
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      {error && <p className="form-error">{error}</p>}

      {mode === 'create' && (
        <Field label="User" required hint="The user this contact belongs to.">
          <AsyncSelect loadOptions={loadUserOptions} value={values.userId} onChange={(e) => set('userId', e.target.value)} required />
        </Field>
      )}

      <Field label="Contact type" required>
        <Select value={values.contactTypeId} onChange={(e) => set('contactTypeId', e.target.value)} required>
          {contactTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Value" required hint="An email address, or a phone/fax number in international format (e.g. +3612345678).">
        <Input value={values.value} onChange={(e) => set('value', e.target.value)} required />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : mode === 'create' ? 'Add contact' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
