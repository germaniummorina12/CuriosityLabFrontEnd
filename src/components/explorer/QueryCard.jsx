import { useState } from 'react';
import Button from '../ui/Button';
import { Input, Textarea } from '../ui/Field';
import AsyncSelect from '../ui/AsyncSelect';
import ResultView from './ResultView';
import { extractErrorMessage } from '../../api/client';

export default function QueryCard({ spec }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries((spec.params || []).map((p) => [p.name, p.defaultValue ?? ''])),
  );
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [ran, setRan] = useState(false);

  const missingRequired = (spec.params || []).some((p) => p.required && !String(values[p.name] ?? '').trim());

  async function run(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await spec.run(values);
      setResult(data);
      setRan(true);
    } catch (err) {
      setError(extractErrorMessage(err));
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="query-card" onSubmit={run}>
      <div className="query-card__head">
        <h3>{spec.title}</h3>
        <p>{spec.description}</p>
      </div>

      {spec.params && spec.params.length > 0 && (
        <div className="query-card__params">
          {spec.params.map((p) =>
            p.type === 'textarea' ? (
              <Textarea
                key={p.name}
                rows={3}
                placeholder={p.placeholder || p.label}
                aria-label={p.label}
                value={values[p.name]}
                onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
              />
            ) : p.type === 'select' ? (
              <AsyncSelect
                key={p.name}
                loadOptions={p.loadOptions}
                placeholder={`Select ${p.label.toLowerCase()}…`}
                aria-label={p.label}
                value={values[p.name]}
                onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
              />
            ) : (
              <Input
                key={p.name}
                type={p.type || 'text'}
                placeholder={p.placeholder || p.label}
                aria-label={p.label}
                value={values[p.name]}
                onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
              />
            ),
          )}
        </div>
      )}

      <Button type="submit" variant="secondary" disabled={loading || missingRequired}>
        {loading ? 'Running…' : 'Run'}
      </Button>

      {error && <p className="query-card__error">{error}</p>}

      {ran && !error && (
        <div className="query-card__result">
          <ResultView data={result} />
        </div>
      )}
    </form>
  );
}
