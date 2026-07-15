// Reusable table wrapper. `columns` is an array of header labels; children are the rows.
// Renders a graceful empty state when `empty` is true.
export default function Table({ columns = [], children, empty, emptyMessage = 'No records found' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-full">
        <thead>
          <tr className="border-b border-slate-100">
            {columns.map((col) => (
              <th key={col} className="table-th">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {empty ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-slate-400">
                {emptyMessage}
              </td>
            </tr>
          ) : children}
        </tbody>
      </table>
    </div>
  );
}
