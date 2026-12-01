import { useState } from 'react';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';

const CREATE_DEFAULTS = { name: '', email: '', age: '', city: '', street: '', postalCode: '' };
const EDIT_DEFAULTS = { name: '', age: '' };

export default function UserForm({ mode, initialValues, onSubmit, onCancel, submitting, error }) {
  const [values, setValues] = useState(() => ({
    ...(mode === 'create' ? CREATE_DEFAULTS : EDIT_DEFAULTS),
    ...initialValues,
  }));

  function set(key, v) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...values, age: values.age === '' ? null : Number(values.age) };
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

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : mode === 'create' ? 'Create user' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
