import { useState } from 'react';
import { Field } from '../../components/ui/Field';
import AsyncSelect from '../../components/ui/AsyncSelect';
import Button from '../../components/ui/Button';
import { loadRoleOptions, loadUserOptions } from '../../config/optionLoaders';

export default function RoleAssignmentForm({ mode, onSubmit, onCancel }) {
  const [roleId, setRoleId] = useState('');
  const [userId, setUserId] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!roleId || !userId) return;
    onSubmit({ roleId, userId });
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <Field label="Role" required>
        <AsyncSelect loadOptions={loadRoleOptions} value={roleId} onChange={(e) => setRoleId(e.target.value)} required />
      </Field>

      <Field label="User" required>
        <AsyncSelect loadOptions={loadUserOptions} value={userId} onChange={(e) => setUserId(e.target.value)} required />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={!roleId || !userId}>
          {mode === 'assign' ? 'Assign role' : 'Remove role'}
        </Button>
      </div>
    </form>
  );
}
