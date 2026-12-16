import { useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import UserProfilePanel from '../users/UserProfilePanel';
import TwoFactorSection from './TwoFactorSection';
import { usersApi } from '../../api/users';
import { extractErrorMessage, http } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

// Self-service view of GET /users/user-profile/{id} — the one profile a non-admin
// account is actually authorized to read (BaseController requires auth on every
// endpoint, and Update.CommandHandler/GetUserProfile.QueryHandler both allow a
// user to act on their own id even without the Admin role).
export default function ProfilePage() {
  const { user } = useAuth();
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({ name: '', age: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) return;
    usersApi.getUserProfile(user.id).then((profile) => {
      setValues({ name: profile.name, age: profile.age ?? '' });
    });
  }, [editing, user.id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await http.put(`/users/${user.id}`, {
        id: user.id,
        name: values.name,
        age: values.age === '' ? null : Number(values.age),
        contacts: [],
        addresses: [],
      });
      toast.success('Profile updated');
      setEditing(false);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="My profile"
        description="Your own record in the registry. Only admins can see or edit everyone else's."
        actions={
          !editing && (
            <Button variant="secondary" onClick={() => setEditing(true)}>
              Edit name / age
            </Button>
          )
        }
      />

      {editing ? (
        <form className="card stack" style={{ maxWidth: 420 }} onSubmit={handleSubmit}>
          {error && <p className="form-error">{error}</p>}
          <Field label="Name" required>
            <Input
              value={values.name}
              onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
              required
              autoFocus
            />
          </Field>
          <Field label="Age" hint="Optional">
            <Input
              type="number"
              min={0}
              value={values.age}
              onChange={(e) => setValues((v) => ({ ...v, age: e.target.value }))}
            />
          </Field>
          <div className="form-actions">
            <Button variant="secondary" type="button" onClick={() => setEditing(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>
      ) : (
        <div className="card" style={{ maxWidth: 480 }}>
          <UserProfilePanel key={version} userId={user.id} />
        </div>
      )}

      <TwoFactorSection />
    </div>
  );
}
