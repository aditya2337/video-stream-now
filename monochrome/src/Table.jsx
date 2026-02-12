export default function Table({ columns, data, className = "" }) {
  return (
    <div className={`overflow-auto border border-[var(--mono-200)] ${className}`.trim()}>
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-[var(--mono-50)] text-[var(--mono-700)]">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="border-b border-[var(--mono-100)] px-4 py-3.5 font-semibold"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr
              key={row.id || index}
              className="border-b border-[var(--mono-100)] last:border-b-0"
            >
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3.5 text-[var(--mono-800)]">
                  {row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
