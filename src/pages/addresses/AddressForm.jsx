import { useState } from 'react';
import { Field, Input } from '../../components/ui/Field';
import AsyncSelect from '../../components/ui/AsyncSelect';
import Button from '../../components/ui/Button';
import { loadUserOptions } from '../../config/optionLoaders';

export default function AddressForm({ mode, initialValues, onSubmit, onCancel, submitting, error }) {
  const [values, setValues] = useState(() => ({ userId: '', city: '', street: '', postalCode: '', ...initialValues }));

  function set(key, v) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(values);
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      {error && <p className="form-error">{error}</p>}

      {mode === 'create' && (
        <Field label="User" required>
          <AsyncSelect loadOptions={loadUserOptions} value={values.userId} onChange={(e) => set('userId', e.target.value)} required />
        </Field>
      )}

      <Field label="City" required>
        <Input value={values.city} onChange={(e) => set('city', e.target.value)} required />
      </Field>
      <Field label="Street" required>
        <Input value={values.street} onChange={(e) => set('street', e.target.value)} required />
      </Field>
      <Field label="Postal code" required>
        <Input value={values.postalCode} onChange={(e) => set('postalCode', e.target.value)} required />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : mode === 'create' ? 'Add address' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
