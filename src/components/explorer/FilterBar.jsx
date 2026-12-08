import { useEffect, useState } from 'react';
import { Input, Select } from '../ui/Field';
import Button from '../ui/Button';
import AsyncSelect from '../ui/AsyncSelect';
import { extractErrorMessage } from '../../api/client';

const PAGE_SIZE = 10;

/**
 * specs: [{ id, label, description, params, resultKey, run(values, page, size) }]
 * run() resolves the backend's paginated envelope { total, page, size, [resultKey]: rows }.
 *
 * refreshToken: bump this (e.g. a counter) after a mutation elsewhere on the page
 * (create/edit/delete) to silently re-fetch the currently active filter's page,
 * so filtered results don't go stale.
 */
export default function FilterBar({ specs, allLabel = 'All', activeSpec, resultCount, refreshToken, onApply, onClear, children }) {
  const [selectedId, setSelectedId] = useState('');
  const [values, setValues] = useState({});
  const [appliedValues, setAppliedValues] = useState({});
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const spec = specs.find((s) => s.id === selectedId) ?? null;
  const missingRequired = spec
    ? (spec.params || []).some((p) => p.required && !String(values[p.name] ?? '').trim())
    : true;
  const totalPages = Math.max(1, Math.ceil((resultCount ?? 0) / PAGE_SIZE));

  function selectFilter(id) {
    setSelectedId(id);
    const next = specs.find((s) => s.id === id);
    setValues(Object.fromEntries((next?.params || []).map((p) => [p.name, ''])));
    setError('');
  }

  async function runPage(targetSpec, targetValues, targetPage) {
    setLoading(true);
    setError('');
    try {
      const result = await targetSpec.run(targetValues, targetPage, PAGE_SIZE);
      setPage(targetPage);
      onApply(targetSpec, result[targetSpec.resultKey], result.total);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function apply(e) {
    e.preventDefault();
    if (!spec) return;
    setAppliedValues(values);
    runPage(spec, values, 0);
  }

  useEffect(() => {
    if (!refreshToken || !activeSpec) return;
    runPage(activeSpec, appliedValues, page);
    // Only re-run when the parent explicitly bumps refreshToken.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshToken]);

  function clear() {
    setSelectedId('');
    setValues({});
    setAppliedValues({});
    setPage(0);
    setError('');
    onClear();
  }

  return (
    <div className="filter-bar-group">
      <form className="filter-bar" onSubmit={apply}>
        <div className="filter-bar__field">
          <label htmlFor="filter-kind">Filter</label>
          <Select id="filter-kind" value={selectedId} onChange={(e) => selectFilter(e.target.value)}>
            <option value="">{allLabel}</option>
            {specs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>

        {spec?.params.map((p) =>
          p.type === 'select' ? (
            <div className="filter-bar__field" key={p.name}>
              <label htmlFor={`filter-${p.name}`}>{p.label}</label>
              <AsyncSelect
                id={`filter-${p.name}`}
                loadOptions={p.loadOptions}
                placeholder={`Select ${p.label.toLowerCase()}…`}
                value={values[p.name] ?? ''}
                onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
              />
            </div>
          ) : (
            <div className="filter-bar__field" key={p.name}>
              <label htmlFor={`filter-${p.name}`}>{p.label}</label>
              <Input
                id={`filter-${p.name}`}
                type={p.type || 'text'}
                value={values[p.name] ?? ''}
                onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
              />
            </div>
          ),
        )}

        {spec && (
          <Button type="submit" variant="primary" disabled={loading || missingRequired}>
            {loading ? 'Filtering…' : 'Apply filter'}
          </Button>
        )}

        {error && <p className="query-card__error">{error}</p>}
      </form>

      {children}

      {activeSpec && (
        <div className="filter-bar__active filter-bar__active--below">
          <span className="filter-bar__active-label">
            {activeSpec.label} · <span className="mono">{resultCount}</span>
          </span>
          {totalPages > 1 && (
            <span className="cluster" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Page <span className="mono">{page + 1}</span> of <span className="mono">{totalPages}</span>
              <Button
                type="button"
                variant="secondary"
                onClick={() => runPage(activeSpec, appliedValues, Math.max(0, page - 1))}
                disabled={page === 0 || loading}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => runPage(activeSpec, appliedValues, Math.min(totalPages - 1, page + 1))}
                disabled={page >= totalPages - 1 || loading}
              >
                Next
              </Button>
            </span>
          )}
          <Button type="button" variant="ghost" onClick={clear}>
            Clear filter
          </Button>
        </div>
      )}
    </div>
  );
}
