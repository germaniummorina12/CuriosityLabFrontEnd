function formatCell(value) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.join(', ') || '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export default function ResultView({ data }) {
  if (data === null || data === undefined) {
    return <p className="result-view__empty">Run the query to see results.</p>;
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return <p className="result-view__empty">No matches.</p>;
    }

    if (typeof data[0] !== 'object' || data[0] === null) {
      return (
        <ul className="result-view__list">
          {data.map((item, i) => (
            <li key={i} className="mono">
              {formatCell(item)}
            </li>
          ))}
        </ul>
      );
    }

    const columns = Object.keys(data[0]);
    return (
      <div className="result-view__table-wrap">
        <table className="result-view__table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c} className="mono">
                    {formatCell(row[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (typeof data === 'object') {
    const entries = Object.entries(data);
    return (
      <dl className="result-view__kv">
        {entries.map(([k, v]) => (
          <div key={k} className="result-view__kv-row">
            <dt>{k}</dt>
            <dd className="mono">{formatCell(v)}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return <p className="result-view__scalar mono">{formatCell(data)}</p>;
}
