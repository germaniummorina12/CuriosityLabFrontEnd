import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

// Google's published "always passes" test key, used as a dev fallback so the
// widget works before a real site key is configured. Replace via
// VITE_RECAPTCHA_SITE_KEY for anything beyond local development.
const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';

let scriptPromise = null;
function loadRecaptchaScript() {
  if (window.grecaptcha?.render) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      // grecaptcha's own onload query-param callback fires once grecaptcha.render
      // actually exists; the <script> tag's load event fires earlier, while the
      // API is still a stub, so relying on it races and throws "render is not a
      // function".
      window.__onRecaptchaApiLoad = resolve;
      const script = document.createElement('script');
      script.src = 'https://www.google.com/recaptcha/api.js?onload=__onRecaptchaApiLoad&render=explicit';
      script.async = true;
      script.defer = true;
      script.onerror = () => reject(new Error('Failed to load reCAPTCHA'));
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

const Recaptcha = forwardRef(function Recaptcha({ onChange }, ref) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetIdRef.current !== null) window.grecaptcha?.reset(widgetIdRef.current);
    },
  }));

  useEffect(() => {
    let cancelled = false;

    loadRecaptchaScript().then(() => {
      if (cancelled || !containerRef.current || widgetIdRef.current !== null) return;
      widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
        sitekey: SITE_KEY,
        callback: onChange,
        'expired-callback': () => onChange(''),
      });
    });

    return () => {
      cancelled = true;
    };
  }, [onChange]);

  return <div ref={containerRef} />;
});

export default Recaptcha;
