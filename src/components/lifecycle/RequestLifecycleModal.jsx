import { useEffect, useRef, useState } from 'react';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import DebugTree from '../ui/DebugTree';
import NetworkDiagram from './NetworkDiagram';
import CodeTrace from './CodeTrace';
import { BASE_URL } from '../../api/client';

const STEP_TITLES = [
  'Building the request',
  'Opening a connection',
  'Encrypting it',
  "The browser's CORS check",
  'Sending it',
  'Inside the server',
  'The response comes back',
  'Back in your code',
  'Inspecting the exchange',
];

const SEND_STEP = 4;
const LAST_STEP = STEP_TITLES.length - 1;

const API_URL = new URL(BASE_URL);
const API_HOST = API_URL.host;
const API_SECURE = API_URL.protocol === 'https:';
const CLIENT_ORIGIN = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';

const CORS_BACKEND_TRACE = [
  `Program.cs → builder.Services.AddCors("Frontend", …)`,
  `→ .WithOrigins("${CLIENT_ORIGIN}").AllowAnyHeader().AllowAnyMethod()`,
  'Set up once at startup — not run per request.',
];

function safeParseBody(data) {
  if (data == null) return undefined;
  if (typeof data !== 'string') return data;
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}

function headersToObject(headers) {
  if (!headers) return {};
  if (typeof headers.toJSON === 'function') return headers.toJSON();
  return { ...headers };
}

function CodeBlock({ children }) {
  return <pre className="code-block">{children}</pre>;
}

export default function RequestLifecycleModal({ open, onClose, spec }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | pending | done | error
  const [elapsedMs, setElapsedMs] = useState(0);
  const [captured, setCaptured] = useState(null);
  const firedRef = useRef(false);
  const timerRef = useRef(null);

  function reset() {
    setStepIndex(0);
    setMaxVisited(0);
    setStatus('idle');
    setElapsedMs(0);
    setCaptured(null);
    firedRef.current = false;
    if (timerRef.current) clearInterval(timerRef.current);
  }

  useEffect(() => {
    if (open) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The real call is made the moment the modal opens — it is never delayed
  // for the sake of the animation. The steps below just narrate, at your own
  // pace, what already happened (or is still happening) over the network.
  useEffect(() => {
    if (!open || firedRef.current) return;
    firedRef.current = true;
    setStatus('pending');
    const start = performance.now();
    timerRef.current = setInterval(() => setElapsedMs(performance.now() - start), 40);

    const finish = (statusLabel, request, response, error) => {
      clearInterval(timerRef.current);
      setElapsedMs(performance.now() - start);
      setCaptured({ request, response, error });
      setStatus(statusLabel);
    };

    spec
      .run()
      .then((res) => {
        finish(
          'done',
          {
            method: res.config.method.toUpperCase(),
            url: `${res.config.baseURL || ''}${res.config.url}`,
            headers: headersToObject(res.config.headers),
            body: safeParseBody(res.config.data),
          },
          { status: res.status, statusText: res.statusText, headers: headersToObject(res.headers), body: res.data },
          null,
        );
      })
      .catch((err) => {
        const res = err.response;
        finish(
          'error',
          {
            method: (err.config?.method || spec.method).toUpperCase(),
            url: `${err.config?.baseURL || ''}${err.config?.url || spec.path}`,
            headers: headersToObject(err.config?.headers),
            body: safeParseBody(err.config?.data),
          },
          res ? { status: res.status, statusText: res.statusText, headers: headersToObject(res.headers), body: res.data } : null,
          { message: err.message },
        );
      });

    return () => clearInterval(timerRef.current);
  }, [open, spec]);

  if (!open) return null;

  const sending = stepIndex === SEND_STEP && status === 'pending';
  const nextDisabled = stepIndex === LAST_STEP || sending;

  function goNext() {
    if (nextDisabled) return;
    setStepIndex((i) => {
      const next = Math.min(i + 1, LAST_STEP);
      setMaxVisited((m) => Math.max(m, next));
      return next;
    });
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  function jumpTo(i) {
    if (i <= maxVisited) setStepIndex(i);
  }

  return (
    <div className="panel-overlay" onMouseDown={onClose}>
      <div className="lifecycle-modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <header className="lifecycle-modal__head">
          <div>
            <p className="lifecycle-modal__eyebrow">How this request works · {spec.title}</p>
            <h2>
              {stepIndex + 1}. {STEP_TITLES[stepIndex]}
            </h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>

        <div className="lifecycle-modal__dots">
          {STEP_TITLES.map((title, i) => (
            <button
              key={title}
              type="button"
              className={`lifecycle-modal__dot${i === stepIndex ? ' lifecycle-modal__dot--active' : ''}${
                i <= maxVisited ? ' lifecycle-modal__dot--visited' : ''
              }`}
              disabled={i > maxVisited}
              onClick={() => jumpTo(i)}
              aria-label={`Step ${i + 1}: ${title}`}
              title={title}
            />
          ))}
        </div>

        <div className="lifecycle-modal__body">
          {status === 'pending' && stepIndex !== SEND_STEP && (
            <p className="lifecycle-modal__note lifecycle-modal__note--live">
              <span className="spinner__mark" /> The real request is already in flight in the background — keep
              going, or jump to "Sending it" to watch it live.
            </p>
          )}

          {stepIndex === 0 && (
            <div className="stack">
              <p>
                Before anything leaves your machine, the browser assembles an HTTP request: a method, a URL, and a
                few headers describing what you're asking for.
              </p>
              <CodeBlock>{`${spec.method} ${spec.path} HTTP/1.1
Host: ${API_HOST}
Accept: application/json`}</CodeBlock>
              <CodeTrace tone="frontend" title="Frontend code that built this" lines={spec.frontendBuild} />
              <NetworkDiagram
                clientLabel={`Browser · ${new URL(CLIENT_ORIGIN).host}`}
                serverLabel={`API · ${API_HOST}`}
                beats={[]}
                caption="Nothing has actually left your machine yet — this is just the plan."
              />
            </div>
          )}

          {stepIndex === 1 && (
            <div className="stack">
              <p>
                The browser resolves <code className="mono">{API_HOST}</code> to an address and opens a TCP
                connection: three small, empty packets just to agree both sides are listening.
              </p>
              <NetworkDiagram
                key={`tcp-${stepIndex}`}
                clientLabel="Browser"
                serverLabel="API server"
                beats={[
                  { key: 'syn', label: 'SYN', direction: 'toServer', delay: 0, status: 'pending' },
                  { key: 'synack', label: 'SYN + ACK', direction: 'toClient', delay: 2300, status: 'pending' },
                  { key: 'ack', label: 'ACK', direction: 'toServer', delay: 4600, status: 'ok' },
                ]}
                caption="Real browsers keep this connection open (“keep-alive”) and reuse it for later requests to the same host, so this handshake usually only happens once."
              />
              <p className="lifecycle-modal__note">
                This is a TCP/IP-level mechanism inside the operating system and browser engine — it isn't code
                either your frontend or backend project wrote.
              </p>
            </div>
          )}

          {stepIndex === 2 && (
            <div className="stack">
              {API_SECURE ? (
                <>
                  <p>Next, the connection is wrapped in TLS so nothing on the way can read or tamper with it.</p>
                  <NetworkDiagram
                    key={`tls-${stepIndex}`}
                    clientLabel="Browser"
                    serverLabel="API server"
                    beats={[
                      { key: 'hello', label: 'ClientHello', direction: 'toServer', delay: 0, status: 'pending' },
                      { key: 'shello', label: 'ServerHello + certificate', direction: 'toClient', delay: 2300, status: 'pending' },
                      { key: 'fin', label: 'Finished — encrypted from here', direction: 'toServer', delay: 4600, status: 'ok' },
                    ]}
                  />
                </>
              ) : (
                <>
                  <p>
                    This API is running on plain HTTP in local development, so this step is skipped — anyone on the
                    network could read this traffic. In production, this exchange runs before anything else is
                    sent, wrapping the connection in encryption.
                  </p>
                  <NetworkDiagram
                    dimmed
                    clientLabel="Browser"
                    serverLabel="API server"
                    beats={[
                      { key: 'hello', label: 'ClientHello', direction: 'toServer', delay: 0, status: 'muted' },
                      { key: 'shello', label: 'ServerHello + certificate', direction: 'toClient', delay: 2300, status: 'muted' },
                    ]}
                    caption="Skipped for localhost:5258 (http, not https)."
                  />
                </>
              )}
              <p className="lifecycle-modal__note">
                Also not application code — this is handled by Kestrel (the server) and the browser's networking
                engine, below anything your controllers or components ever see.
              </p>
            </div>
          )}

          {stepIndex === 3 && (
            <div className="stack">
              <p>
                Your app runs at <code className="mono">{CLIENT_ORIGIN}</code> and the API runs at{' '}
                <code className="mono">{API_URL.origin}</code> — different ports, so as far as the browser is
                concerned these are different origins. Every cross-origin request carries an{' '}
                <code className="mono">Origin</code> header, and the response must answer with a matching{' '}
                <code className="mono">Access-Control-Allow-Origin</code> or the browser throws the response away
                before your code ever sees it.
              </p>
              <CodeBlock>{`Origin: ${CLIENT_ORIGIN}
→ API must respond with:
Access-Control-Allow-Origin: ${CLIENT_ORIGIN}`}</CodeBlock>
              <CodeTrace tone="backend" title="Backend code that allows this" lines={CORS_BACKEND_TRACE} />
              <p className="lifecycle-modal__note">
                The actual check is run by the browser internally — page scripts never get to read the header
                value, even though you can see it in devtools' Network tab.
              </p>
            </div>
          )}

          {stepIndex === SEND_STEP && (
            <div className="stack">
              <p>This is the real request — sent the instant you triggered this action, not staged for the demo.</p>
              <NetworkDiagram
                clientLabel="Browser"
                serverLabel="API server"
                beats={[
                  {
                    key: 'req',
                    label: `${spec.method} ${spec.path}`,
                    direction: 'toServer',
                    delay: 0,
                    status: status === 'pending' ? 'pending' : status === 'error' ? 'error' : 'ok',
                  },
                ]}
              />
              <div className="lifecycle-modal__live-status">
                {status === 'pending' && (
                  <>
                    <span className="spinner__mark" /> Waiting on the server… <span className="mono">{Math.round(elapsedMs)} ms</span>
                  </>
                )}
                {status === 'done' && (
                  <span>
                    Response received in <span className="mono">{Math.round(elapsedMs)} ms</span> — status{' '}
                    <span className="mono">{captured?.response?.status}</span>
                  </span>
                )}
                {status === 'error' && (
                  <span>
                    Request failed after <span className="mono">{Math.round(elapsedMs)} ms</span>
                    {captured?.response ? (
                      <>
                        {' '}
                        — status <span className="mono">{captured.response.status}</span>
                      </>
                    ) : (
                      <> — {captured?.error?.message}</>
                    )}
                  </span>
                )}
              </div>
              {captured?.request?.body !== undefined && (
                <>
                  <p className="lifecycle-modal__note">This is the exact body that went out, as you entered it:</p>
                  <CodeBlock>{JSON.stringify(captured.request.body, null, 2)}</CodeBlock>
                </>
              )}
            </div>
          )}

          {stepIndex === 5 && (
            <div className="stack">
              <p>While that request was in flight, here's what ran on the server to answer it:</p>
              <CodeTrace tone="backend" title="Backend code that handled it" lines={spec.backendTrace} />
              {status === 'error' && (
                <p className="form-error">
                  This particular run didn't make it all the way through — it stopped with{' '}
                  {captured?.response ? `status ${captured.response.status}` : captured?.error?.message}.
                </p>
              )}
            </div>
          )}

          {stepIndex === 6 && (
            <div className="stack">
              <p>The server sends its answer back over the same open connection.</p>
              <NetworkDiagram
                clientLabel="Browser"
                serverLabel="API server"
                beats={[
                  {
                    key: 'res',
                    label: captured?.response ? `${captured.response.status} ${captured.response.statusText}` : '—',
                    direction: 'toClient',
                    delay: 0,
                    status: status === 'error' ? 'error' : 'ok',
                  },
                ]}
              />
              <p className="lifecycle-modal__note">
                This is the real, exact response body the API sent back for this request — not a sample.
              </p>
              <CodeBlock>{`HTTP/1.1 ${captured?.response?.status ?? '—'} ${captured?.response?.statusText ?? ''}
${Object.entries(captured?.response?.headers || {})
  .map(([k, v]) => `${k}: ${v}`)
  .join('\n')}

${JSON.stringify(captured?.response?.body ?? captured?.error?.message, null, 2)?.slice(0, 1200) || '(empty body)'}`}</CodeBlock>
            </div>
          )}

          {stepIndex === 7 && (
            <div className="stack">
              <p>
                Back in the browser, axios resolves the promise your code was awaiting, and whichever component
                made the call picks up from there.
              </p>
              <CodeTrace tone="frontend" title="Frontend code that receives it" lines={spec.frontendReceive} />
            </div>
          )}

          {stepIndex === LAST_STEP && (
            <div className="stack">
              <p>Here's the full exchange, the way a debugger would show it to you.</p>
              <div className="lifecycle-modal__inspect-grid">
                <DebugTree label="request" value={captured?.request} />
                <DebugTree label="response" value={captured?.response || captured?.error} />
              </div>
            </div>
          )}
        </div>

        <footer className="lifecycle-modal__foot">
          <Button variant="ghost" onClick={reset}>
            Restart
          </Button>
          <div className="lifecycle-modal__foot-spacer" />
          <Button variant="secondary" onClick={goBack} disabled={stepIndex === 0}>
            Back
          </Button>
          <Button variant="primary" onClick={goNext} disabled={nextDisabled}>
            {sending ? 'Waiting…' : 'Next'}
          </Button>
        </footer>
      </div>
    </div>
  );
}
