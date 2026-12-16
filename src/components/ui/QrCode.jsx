import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

// Renders entirely client-side via the `qrcode` package — the value (e.g. an
// otpauth:// URI carrying a 2FA secret) never leaves the browser.
export default function QrCode({ value, size = 180 }) {
  const [src, setSrc] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setSrc(null);
    setFailed(false);
    QRCode.toDataURL(value, { width: size, margin: 1, color: { dark: '#182430', light: '#ffffff' } })
      .then((url) => {
        if (!cancelled) setSrc(url);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (failed) return null;

  if (!src) {
    return <div className="qr-code qr-code--loading" style={{ width: size, height: size }} />;
  }

  return <img className="qr-code" src={src} width={size} height={size} alt="QR code for authenticator app setup" />;
}
