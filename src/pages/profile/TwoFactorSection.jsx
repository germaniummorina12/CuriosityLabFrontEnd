import { useEffect, useRef, useState } from 'react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Panel from '../../components/ui/Panel';
import QrCode from '../../components/ui/QrCode';
import Spinner from '../../components/ui/Spinner';
import { Field, Input } from '../../components/ui/Field';
import { authApi } from '../../api/auth';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

// Splits a base32 secret into 4-char groups ("ABCD EFGH …") — authenticator apps show
// it the same way, and it's far easier to read/type correctly than one long run.
function groupKey(key) {
  return key.match(/.{1,4}/g)?.join(' ') ?? key;
}

function CopyButton({ value, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Button type="button" variant="secondary" onClick={handleClick}>
      {copied ? 'Copied' : label}
    </Button>
  );
}

function RecoveryCodes({ codes }) {
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="recovery-codes">
        {codes.map((c) => (
          <span key={c} className="mono">
            {c}
          </span>
        ))}
      </div>
      <div>
        <CopyButton value={codes.join('\n')} label="Copy all codes" />
      </div>
    </div>
  );
}

// A 6-digit code field that strips anything but digits and fires onComplete the
// moment the 6th digit lands, so confirming a code is just "type it" — no separate
// button tap needed on top of what people already expect from a passcode prompt.
function CodeInput({ value, onChange, onComplete, autoFocus }) {
  return (
    <Input
      className="code-input"
      value={value}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
        onChange(digits);
        if (digits.length === 6) onComplete(digits);
      }}
      required
      autoFocus={autoFocus}
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="000000"
      maxLength={6}
    />
  );
}

export default function TwoFactorSection() {
  const toast = useToast();
  const [status, setStatus] = useState(null);
  const [statusError, setStatusError] = useState('');

  const [setupOpen, setSetupOpen] = useState(false);
  const [setupData, setSetupData] = useState(null);
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [setupError, setSetupError] = useState('');
  const [newRecoveryCodes, setNewRecoveryCodes] = useState(null);

  const [confirmDisable, setConfirmDisable] = useState(false);
  const [disabling, setDisabling] = useState(false);

  const [regenerateOpen, setRegenerateOpen] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [regeneratedCodes, setRegeneratedCodes] = useState(null);

  function refreshStatus() {
    setStatusError('');
    authApi
      .getTwoFactorStatus()
      .then((r) => setStatus(r.isTwoFactorEnabled))
      .catch(() => setStatusError('Could not load two-factor status.'));
  }

  useEffect(() => {
    refreshStatus();
  }, []);

  async function openSetup() {
    setSetupOpen(true);
    setSetupError('');
    setCode('');
    setNewRecoveryCodes(null);
    try {
      const data = await authApi.enable2Fa();
      setSetupData(data);
    } catch (err) {
      setSetupError(extractErrorMessage(err));
    }
  }

  function closeSetup() {
    setSetupOpen(false);
    setSetupData(null);
    setNewRecoveryCodes(null);
    refreshStatus();
  }

  async function verifyCode(submittedCode) {
    setVerifying(true);
    setSetupError('');
    try {
      const result = await authApi.verify2Fa(submittedCode);
      toast.success('Two-factor authentication enabled');
      if (result.recoveryCodes?.length) {
        setNewRecoveryCodes(result.recoveryCodes);
      } else {
        closeSetup();
      }
    } catch (err) {
      setSetupError(extractErrorMessage(err));
      setCode('');
    } finally {
      setVerifying(false);
    }
  }

  async function handleDisable() {
    setDisabling(true);
    try {
      await authApi.disable2Fa();
      toast.success('Two-factor authentication disabled');
      setConfirmDisable(false);
      refreshStatus();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDisabling(false);
    }
  }

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      const result = await authApi.regenerateRecoveryCodes();
      setRegeneratedCodes(result.recoveryCodes);
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setRegenerateOpen(false);
    } finally {
      setRegenerating(false);
    }
  }

  function closeRegenerate() {
    setRegenerateOpen(false);
    setRegeneratedCodes(null);
  }

  return (
    <div className="card stack" style={{ maxWidth: 480 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600 }}>Two-factor authentication</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>
            Require a code from an authenticator app when signing in.
          </p>
        </div>
        {status !== null && (
          <Badge tone={status ? 'accent' : 'muted'}>{status ? 'Enabled' : 'Disabled'}</Badge>
        )}
      </div>

      {statusError && <p className="form-error">{statusError}</p>}

      {status === null && !statusError ? (
        <Spinner label="Loading status" />
      ) : status ? (
        <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
          <Button variant="secondary" onClick={() => setRegenerateOpen(true)}>
            Regenerate recovery codes
          </Button>
          <Button variant="secondary" onClick={() => setConfirmDisable(true)}>
            Disable
          </Button>
        </div>
      ) : (
        <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
          <Button variant="primary" onClick={openSetup}>
            Enable two-factor authentication
          </Button>
        </div>
      )}

      <Panel open={setupOpen} title="Set up two-factor authentication" onClose={closeSetup} width={460}>
        {!setupData && !setupError && <Spinner label="Generating setup key" />}
        {setupError && !newRecoveryCodes && <p className="form-error">{setupError}</p>}

        {setupData && !newRecoveryCodes && (
          <div className="stack setup-steps">
            <div className="setup-step">
              <span className="setup-step__index">1</span>
              <div className="stack" style={{ gap: 8 }}>
                <p style={{ fontSize: 13 }}>
                  Open an authenticator app (Google Authenticator, Authy, 1Password, …) and scan this code to add
                  the account.
                </p>
                <div className="setup-qr">
                  <QrCode value={setupData.authUri} size={176} />
                </div>
                <details className="setup-manual">
                  <summary>Scanning on this device instead, or the camera didn't work?</summary>
                  <div className="stack" style={{ gap: 8, paddingTop: 8 }}>
                    <div>
                      <a className="btn btn--secondary" href={setupData.authUri}>
                        Open in authenticator app
                      </a>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Or enter this key by hand:</p>
                    <div className="setup-key-row">
                      <code className="mono setup-key">{groupKey(setupData.key)}</code>
                      <CopyButton value={setupData.key} />
                    </div>
                  </div>
                </details>
              </div>
            </div>

            <div className="setup-step">
              <span className="setup-step__index">2</span>
              <form
                className="stack"
                style={{ gap: 8, width: '100%' }}
                onSubmit={(e) => {
                  e.preventDefault();
                  verifyCode(code);
                }}
              >
                <p style={{ fontSize: 13 }}>Enter the 6-digit code the app is now showing for this account.</p>
                <Field label="Authentication code" required>
                  <CodeInput value={code} onChange={setCode} onComplete={verifyCode} autoFocus />
                </Field>
                <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
                  <Button variant="primary" type="submit" disabled={verifying || code.length !== 6}>
                    {verifying ? 'Verifying…' : 'Verify & enable'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {newRecoveryCodes && (
          <div className="stack">
            <p style={{ fontSize: 13 }}>
              Save these recovery codes somewhere safe. Each one can be used once to sign in if you lose access to
              your authenticator app.
            </p>
            <RecoveryCodes codes={newRecoveryCodes} />
            <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
              <Button variant="primary" onClick={closeSetup}>
                I've saved these codes
              </Button>
            </div>
          </div>
        )}
      </Panel>

      <ConfirmDialog
        open={confirmDisable}
        title="Disable two-factor authentication?"
        description="Signing in will only require your password from now on."
        confirmLabel="Disable"
        busy={disabling}
        onConfirm={handleDisable}
        onCancel={() => setConfirmDisable(false)}
      />

      <Panel open={regenerateOpen} title="Regenerate recovery codes" onClose={closeRegenerate} width={440}>
        {!regeneratedCodes ? (
          <div className="stack">
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Your existing recovery codes will stop working and be replaced with a new set.
            </p>
            <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
              <Button variant="primary" onClick={handleRegenerate} disabled={regenerating}>
                {regenerating ? 'Generating…' : 'Generate new codes'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="stack">
            <p style={{ fontSize: 13 }}>Save these new recovery codes. The old ones no longer work.</p>
            <RecoveryCodes codes={regeneratedCodes} />
            <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
              <Button variant="primary" onClick={closeRegenerate}>
                Done
              </Button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
