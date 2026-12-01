import { useState } from 'react';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';

export default function RestoreAddressForm({ onSubmit, onCancel }) {
  const [addressId, setAddressId] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (addressId === '') return;
    onSubmit({ addressId });
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <Field
        label="Address id"
        required
        hint="Deleted addresses are soft-deleted and don't appear in any list, so there's no name to pick from — you need their id."
      >
        <Input type="number" min="0" value={addressId} onChange={(e) => setAddressId(e.target.value)} required autoFocus />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={addressId === ''}>
          Restore address
        </Button>
      </div>
    </form>
  );
}
