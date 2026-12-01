import { useState } from 'react';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';

export default function RestoreUserForm({ onSubmit, onCancel }) {
  const [userId, setUserId] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (userId === '') return;
    onSubmit({ userId });
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <Field
        label="User id"
        required
        hint="Deleted users are soft-deleted and don't appear in any list, so there's no name to pick from — you need their id."
      >
        <Input type="number" min="0" value={userId} onChange={(e) => setUserId(e.target.value)} required autoFocus />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={userId === ''}>
          Restore user
        </Button>
      </div>
    </form>
  );
}
