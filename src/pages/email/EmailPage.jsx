import { useState } from 'react';
import PageHeader from '../../components/ui/PageHeader';
import { Field, Input } from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import { emailApi, fileToBase64 } from '../../api/email';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function EmailPage() {
  const toast = useToast();
  const [recipient, setRecipient] = useState('');
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      setError('Choose a file to attach first.');
      return;
    }
    setSending(true);
    setError('');
    try {
      const base64 = await fileToBase64(file);
      await emailApi.sendTestAttachment({
        recipient,
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        file: base64,
      });
      toast.success(`Test email sent to ${recipient}`);
      setFile(null);
      e.target.reset();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Test email" description="Sends a test email with a file attached, through the API's email service." />

      <form className="card stack" style={{ maxWidth: 420 }} onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        <Field label="Recipient" required>
          <Input type="email" value={recipient} onChange={(e) => setRecipient(e.target.value)} required />
        </Field>

        <Field label="Attachment" required hint="Any file type.">
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
        </Field>

        <div className="form-actions">
          <Button variant="primary" type="submit" disabled={sending}>
            {sending ? 'Sending…' : 'Send test email'}
          </Button>
        </div>
      </form>
    </div>
  );
}
