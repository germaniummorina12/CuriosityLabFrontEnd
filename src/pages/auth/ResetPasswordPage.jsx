import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import { extractErrorMessage } from '../../api/client';
import { authApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

// Lands here from the reset email's link: {origin}/reset-password?email=&token=
// (see ApplicationEndPoints:ResetPassword in the API's appsettings).
export default function ResetPasswordPage() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') ?? '';
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (!email || !token) {
    return (
      <div className="auth-shell">
        <div className="card stack auth-card">
          <h1 style={{ fontSize: 20 }}>Reset password</h1>
          <p className="form-error">This reset link is missing its email or token.</p>
          <Link to="/forgot-password" style={{ fontSize: 13, color: 'inherit' }}>
            Request a new link
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await authApi.resetPassword(email, token, password);
      toast.success('Password updated. Sign in with your new password.');
      navigate('/login', { replace: true });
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
          <h1 style={{ fontSize: 20 }}>Choose a new password</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{email}</p>
        </div>

        {error && <p className="form-error">{error}</p>}

        <Field
          label="New password"
          required
          hint="At least 6 characters, with upper & lower case, a number, and a symbol"
        >
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
        </Field>
        <Field label="Confirm new password" required>
          <Input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </Field>

        <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? 'Updating…' : 'Update password'}
          </Button>
        </div>
      </form>
    </div>
  );
}
