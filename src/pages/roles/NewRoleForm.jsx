import { useState } from 'react';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';

export default function NewRoleForm({ onSubmit, onCancel }) {
  const [name, setName] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(name.trim());
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <Field label="Name" required>
        <Input value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={!name.trim()}>
          Create role
        </Button>
      </div>
    </form>
  );
}
