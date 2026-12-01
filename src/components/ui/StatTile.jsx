export default function StatTile({ label, value, hint }) {
  return (
    <div className="stat-tile">
      <span className="stat-tile__value mono">{value}</span>
      <span className="stat-tile__label">{label}</span>
      {hint && <span className="stat-tile__hint">{hint}</span>}
    </div>
  );
}
