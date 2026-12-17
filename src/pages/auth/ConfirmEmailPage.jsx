import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../../api/auth';
import { extractErrorMessage } from '../../api/client';

// Lands here from the confirmation email's link: {origin}/confirm?email=&token=
// (see ApplicationEndPoints:Confirmation in the API's appsettings). Confirming isn't
// required to sign in today, but it's what marks the account's email as verified.
export default function ConfirmEmailPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email');
  const token = searchParams.get('token');
  const [status, setStatus] = useState('pending');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!email || !token) {
      setStatus('error');
      setError('This confirmation link is missing its email or token.');
      return;
    }
    authApi
      .confirmEmail(email, token)
      .then(() => setStatus('success'))
      .catch((err) => {
        setStatus('error');
        setError(extractErrorMessage(err));
      });
  }, [email, token]);

  return (
    <div className="auth-shell">
      <div className="card stack auth-card">
        <h1 style={{ fontSize: 20 }}>Confirm your email</h1>

        {status === 'pending' && <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Confirming…</p>}

        {status === 'success' && (
          <>
            <p style={{ fontSize: 13 }}>Your email address is confirmed.</p>
            <Link to="/login" className="btn btn--primary" style={{ textAlign: 'center' }}>
              Sign in
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <p className="form-error">{error}</p>
            <Link to="/login" style={{ fontSize: 13, color: 'inherit' }}>
              ← Back to sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
