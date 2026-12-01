import { useEffect, useState } from 'react';
import ResultView from './ResultView';
import Spinner from '../ui/Spinner';
import { extractErrorMessage } from '../../api/client';

/**
 * Renders a zero-param lookup's result directly as a table on page load —
 * no "Run" button, since there's nothing for the user to input.
 */
export default function AutoResultTable({ spec }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    spec
      .run()
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [spec]);

  return (
    <div className="card stack">
      <div>
        <h2 className="section-title">{spec.title}</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{spec.description}</p>
      </div>
      {error ? <p className="form-error">{error}</p> : result === null ? <Spinner label="Loading" /> : <ResultView data={result} />}
    </div>
  );
}
