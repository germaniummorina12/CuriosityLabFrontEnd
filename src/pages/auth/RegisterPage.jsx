import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const EMPTY = { name: '', email: '', age: '', password: '', city: '', street: '', postalCode: '' };

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await register({ ...form, age: form.age === '' ? null : Number(form.age) });
      toast.success('Account created. Sign in to continue.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <form className="card stack auth-card" style={{ maxWidth: 480 }} onSubmit={handleSubmit}>
        <div>
          <h1 style={{ fontSize: 20 }}>Create an account</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Registers a new user in the registry, with a starting address and email contact.
          </p>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-grid">
          <Field label="Name" required>
            <Input value={form.name} onChange={set('name')} required autoFocus />
          </Field>
          <Field label="Age" hint="Optional">
            <Input type="number" value={form.age} onChange={set('age')} min={0} />
          </Field>
          <Field label="Email" required>
            <Input type="email" value={form.email} onChange={set('email')} required />
          </Field>
          <Field label="Password" required hint="At least 8 characters">
            <Input type="password" value={form.password} onChange={set('password')} required minLength={8} />
          </Field>
          <Field label="City" required>
            <Input value={form.city} onChange={set('city')} required />
          </Field>
          <Field label="Street" required>
            <Input value={form.street} onChange={set('street')} required />
          </Field>
          <Field label="Postal code" required>
            <Input value={form.postalCode} onChange={set('postalCode')} required />
          </Field>
        </div>

        <div className="form-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/login" style={{ fontSize: 13 }}>
            Already have an account? Sign in
          </Link>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create account'}
          </Button>
        </div>
      </form>
    </div>
  );
}
