import { useEffect, useState } from 'react';
import { Select } from './Field';

/**
 * A <select> whose options are fetched asynchronously once on mount.
 * loadOptions: () => Promise<[{ value, label }]>
 */
export default function AsyncSelect({ loadOptions, value, onChange, placeholder = 'Select…', required, id, 'aria-label': ariaLabel }) {
  const [options, setOptions] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    loadOptions()
      .then((opts) => {
        if (active) setOptions(opts);
      })
      .catch(() => {
        if (active) setError('Could not load options.');
      });
    return () => {
      active = false;
    };
  }, [loadOptions]);

  return (
    <>
      <Select id={id} aria-label={ariaLabel} value={value} onChange={onChange} required={required} disabled={!options}>
        <option value="">{error ? 'Failed to load' : options ? placeholder : 'Loading…'}</option>
        {options?.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
      {error && <span className="field__error">{error}</span>}
    </>
  );
}
