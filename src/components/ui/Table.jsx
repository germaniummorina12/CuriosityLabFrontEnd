import Spinner from './Spinner';
import EmptyState from './EmptyState';

/**
 * columns: [{ key, label, width?, render?(row) }]
 * rows: array of data objects. Each row should carry a stable id via rowKey.
 */
export default function Table({
  columns,
  rows,
  rowKey = (row, i) => row.id ?? i,
  loading,
  emptyTitle = 'Nothing here yet',
  emptyHint,
  actions,
  dense,
}) {
  if (loading) {
    return (
      <div className="table-wrap table-wrap--state">
        <Spinner label="Loading records" />
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="table-wrap table-wrap--state">
        <EmptyState title={emptyTitle} hint={emptyHint} />
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className={dense ? 'table table--dense' : 'table'}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                {col.label}
              </th>
            ))}
            {actions && <th className="table__actions-head">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={rowKey(row, i)}>
              {columns.map((col) => (
                <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
              ))}
              {actions && (
                <td>
                  <div className="table__actions">{actions(row)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
