import { useCallback, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Recaptcha from '../../components/ui/Recaptcha';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const recaptchaRef = useRef(null);
  const handleCaptchaChange = useCallback((token) => setCaptchaToken(token), []);

  if (isAuthenticated) {
    return <Navigate to={location.state?.from ?? '/'} replace />;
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
      const result = await login(email, password, captchaToken);
      toast.success(`Welcome back, ${result.name}`);
      navigate(location.state?.from ?? '/', { replace: true });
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
      <form className="card stack auth-card" onSubmit={handleSubmit}>
        <div>
          <h1 style={{ fontSize: 20 }}>Sign in</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Every endpoint now requires an authenticated session.
          </p>
        </div>

        {error && <p className="form-error">{error}</p>}

        <Field label="Email" required>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </Field>

        <Field label="Password" required>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>

        <Recaptcha ref={recaptchaRef} onChange={handleCaptchaChange} />

        <div className="form-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/register" style={{ fontSize: 13, color: 'inherit' }}>
            Need an account? <span style={{ color: '#2563eb', textDecoration: 'underline' }}>Register here</span>
          </Link>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </div>
      </form>
    </div>
  );
}
