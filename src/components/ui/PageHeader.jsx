export default function PageHeader({ title, count, description, actions }) {
  return (
    <header className="page-header">
      <div className="page-header__title-row">
        <h1>{title}</h1>
        {count != null && <span className="page-header__count mono">{count}</span>}
      </div>
      {description && <p className="page-header__description">{description}</p>}
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}
