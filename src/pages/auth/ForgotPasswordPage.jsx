import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import { extractErrorMessage } from '../../api/client';
import { authApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPasswordPage() {
  const { isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <form className="card stack auth-card" onSubmit={handleSubmit}>
        <div>
          <h1 style={{ fontSize: 20 }}>Reset your password</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            We'll email you a link to choose a new password.
          </p>
        </div>

        {error && <p className="form-error">{error}</p>}

        {sent ? (
          <p style={{ fontSize: 13 }}>Check {email} for a reset link.</p>
        ) : (
          <Field label="Email" required>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
        )}

        <div className="form-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/login" style={{ fontSize: 13, color: 'inherit' }}>
            ← Back to sign in
          </Link>
          {!sent && (
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send reset link'}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
