import { useCallback, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Recaptcha from '../../components/ui/Recaptcha';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const EMPTY = { name: '', email: '', age: '', password: '', city: '', street: '', postalCode: '' };

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [captchaToken, setCaptchaToken] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const recaptchaRef = useRef(null);
  const handleCaptchaChange = useCallback((token) => setCaptchaToken(token), []);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!captchaToken) {
      setError('Please complete the captcha.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await register({ ...form, age: form.age === '' ? null : Number(form.age), captchaToken });
      toast.success('Account created. Check your email to confirm it, then sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
      recaptchaRef.current?.reset();
      setCaptchaToken('');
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
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Name" required>
              <Input value={form.name} onChange={set('name')} required autoFocus />
            </Field>
          </div>

          <Field label="Email" required>
            <Input type="email" value={form.email} onChange={set('email')} required />
          </Field>
          <Field label="Age" hint="Optional">
            <Input type="number" value={form.age} onChange={set('age')} min={0} />
          </Field>

          <div style={{ gridColumn: '1 / -1' }}>
            <Field
              label="Password"
              required
              hint="At least 6 characters, with upper & lower case, a number, and a symbol"
            >
              <Input type="password" value={form.password} onChange={set('password')} required minLength={6} />
            </Field>
          </div>

          <span className="auth-section-label">Home address</span>

          <Field label="City" required>
            <Input value={form.city} onChange={set('city')} required />
          </Field>
          <Field label="Street" required>
            <Input value={form.street} onChange={set('street')} required />
          </Field>

          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Postal code" required>
              <Input value={form.postalCode} onChange={set('postalCode')} required />
            </Field>
          </div>
        </div>

        <Recaptcha ref={recaptchaRef} onChange={handleCaptchaChange} />

        <div className="form-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/login" style={{ fontSize: 13, color: 'inherit' }}>
            Already have an account? <span style={{ color: '#2563eb', textDecoration: 'underline' }}>Sign in</span>
          </Link>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create account'}
          </Button>
        </div>
      </form>
    </div>
  );
}
