import { useEffect } from 'react';
import Icon from './Icon';

export default function Panel({ open, title, subtitle, onClose, children, width = 420 }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="panel-overlay" onMouseDown={onClose}>
      <aside
        className="panel"
        style={{ width }}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <header className="panel__head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="panel__subtitle">{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>
        <div className="panel__body">{children}</div>
      </aside>
    </div>
  );
}
