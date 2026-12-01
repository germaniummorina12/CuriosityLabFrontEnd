import { useEffect, useState } from 'react';
import { Field, Input, Select } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import { usersApi } from '../../api/users';

export default function UpdateAgeForm({ onSubmit, onCancel }) {
  const [users, setUsers] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [userId, setUserId] = useState('');
  const [age, setAge] = useState('');

  useEffect(() => {
    usersApi
      .getAll(0, 1000)
      .then((data) => setUsers(data.users))
      .catch(() => setLoadError('Could not load the user list.'));
  }, []);

  const selected = users?.find((u) => String(u.id) === userId);

  function handleSubmit(e) {
    e.preventDefault();
    if (!selected || age === '') return;
    onSubmit({ userId: selected.id, userName: selected.name, age });
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      {loadError && <p className="form-error">{loadError}</p>}

      <Field label="User" required hint="Sets this user's age without changing their name.">
        <Select value={userId} onChange={(e) => setUserId(e.target.value)} required disabled={!users}>
          <option value="">{users ? 'Select a user…' : 'Loading users…'}</option>
          {users?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} — #{u.id}
              {u.age != null ? ` (currently ${u.age})` : ''}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="New age" required>
        <Input type="number" min="0" value={age} onChange={(e) => setAge(e.target.value)} required />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={!selected || age === ''}>
          Update age
        </Button>
      </div>
    </form>
  );
}
