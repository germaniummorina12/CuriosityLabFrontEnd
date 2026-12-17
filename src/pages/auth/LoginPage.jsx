import { useCallback, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Recaptcha from '../../components/ui/Recaptcha';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { isAuthenticated, login, loginWith2Fa, loginWithRecoveryCode } = useAuth();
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

  // Set once the password step comes back with { twoFactorRequired: true, email } —
  // switches the form to the authenticator/recovery-code step for that account.
  const [twoFactorEmail, setTwoFactorEmail] = useState(null);
  const [useRecoveryCode, setUseRecoveryCode] = useState(false);
  const [code, setCode] = useState('');

  if (isAuthenticated) {
    return <Navigate to={location.state?.from ?? '/'} replace />;
  }

  function finishLogin(result) {
    toast.success(`Welcome back, ${result.name}`);
    navigate(location.state?.from ?? '/', { replace: true });
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    if (!captchaToken) {
      setError('Please complete the captcha.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const result = await login(email, password, captchaToken);
      if (result.twoFactorRequired) {
        setTwoFactorEmail(result.email);
      } else {
        finishLogin(result);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
      recaptchaRef.current?.reset();
      setCaptchaToken('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTwoFactorSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const result = useRecoveryCode
        ? await loginWithRecoveryCode(twoFactorEmail, code)
        : await loginWith2Fa(twoFactorEmail, code);
      finishLogin(result);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function backToPassword() {
    setTwoFactorEmail(null);
    setUseRecoveryCode(false);
    setCode('');
    setError('');
  }

  if (twoFactorEmail) {
    return (
      <div className="auth-shell">
        <form className="card stack auth-card" onSubmit={handleTwoFactorSubmit}>
          <div>
            <h1 style={{ fontSize: 20 }}>Two-factor verification</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
              {useRecoveryCode
                ? 'Enter one of your saved recovery codes.'
                : 'Enter the 6-digit code from your authenticator app.'}
            </p>
          </div>

          {error && <p className="form-error">{error}</p>}

          <Field label={useRecoveryCode ? 'Recovery code' : 'Authentication code'} required>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              autoFocus
              autoComplete="one-time-code"
              inputMode={useRecoveryCode ? 'text' : 'numeric'}
            />
          </Field>

          <div className="form-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              style={{ fontSize: 13, color: 'inherit', background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
              onClick={() => {
                setUseRecoveryCode((v) => !v);
                setCode('');
                setError('');
              }}
            >
              {useRecoveryCode ? 'Use authenticator code instead' : 'Use a recovery code instead'}
            </button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Verifying…' : 'Verify'}
            </Button>
          </div>

          <button
            type="button"
            style={{ fontSize: 13, color: 'var(--text-muted)', background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
            onClick={backToPassword}
          >
            ← Back to sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <form className="card stack auth-card" onSubmit={handlePasswordSubmit}>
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

        <Link to="/forgot-password" style={{ fontSize: 12.5, color: 'var(--text-muted)', alignSelf: 'flex-end' }}>
          Forgot password?
        </Link>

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
