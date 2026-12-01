/**
 * Shows which actual code is responsible for a step — a breadcrumb of real
 * file/function names, tagged as running in the browser (frontend) or on
 * the server (backend), so it's clear whose code is doing what.
 */
export default function CodeTrace({ tone, title, lines }) {
  if (!lines || lines.length === 0) return null;

  return (
    <div className={`code-trace code-trace--${tone}`}>
      <p className="code-trace__title">
        <span className="code-trace__dot" />
        {title}
      </p>
      <ol className="code-trace__list">
        {lines.map((line, i) => (
          <li key={line} style={{ animationDelay: `${i * 650}ms` }}>
            {line}
          </li>
        ))}
      </ol>
    </div>
  );
}
