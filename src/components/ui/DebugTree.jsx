import { useState } from 'react';
import Icon from './Icon';

function typeLabel(value) {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return `array[${value.length}]`;
  return typeof value;
}

function isExpandable(value) {
  return value !== null && typeof value === 'object';
}

function previewValue(value) {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return `Array(${value.length})`;
  if (typeof value === 'object') {
    const keys = Object.keys(value);
    return `{ ${keys.slice(0, 3).join(', ')}${keys.length > 3 ? ', …' : ''} }`;
  }
  if (typeof value === 'string') {
    const trimmed = value.length > 72 ? `${value.slice(0, 72)}…` : value;
    return `"${trimmed}"`;
  }
  return String(value);
}

function entriesOf(value) {
  if (Array.isArray(value)) return value.map((v, i) => [String(i), v]);
  return Object.entries(value);
}

function DebugRow({ name, value, depth }) {
  const expandable = isExpandable(value);
  const [open, setOpen] = useState(depth < 1);

  return (
    <>
      <div className="debug-tree__row" style={{ paddingLeft: depth * 16 }}>
        <div className="debug-tree__name">
          {expandable ? (
            <button type="button" className="debug-tree__toggle" onClick={() => setOpen((o) => !o)}>
              <Icon name={open ? 'chevronDown' : 'chevronRight'} size={11} />
            </button>
          ) : (
            <span className="debug-tree__toggle-spacer" />
          )}
          <span className="mono">{name}</span>
        </div>
        <div className="debug-tree__value mono">{previewValue(value)}</div>
        <div className="debug-tree__type mono">{typeLabel(value)}</div>
      </div>
      {expandable &&
        open &&
        entriesOf(value).map(([k, v]) => <DebugRow key={k} name={k} value={v} depth={depth + 1} />)}
    </>
  );
}

/**
 * A Visual-Studio-watch-style tree: Name / Value / Type columns, expandable nodes.
 */
export default function DebugTree({ label, value }) {
  return (
    <div className="debug-tree">
      <div className="debug-tree__header">
        <span>Name</span>
        <span>Value</span>
        <span>Type</span>
      </div>
      <DebugRow name={label} value={value} depth={0} />
    </div>
  );
}
