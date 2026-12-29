export interface PropRow {
  name: string;
  required?: boolean;
  type: string;
  defaultValue?: string;
  description: string;
}

export function PropsTable({ rows }: { rows: PropRow[] }) {
  return (
    <div className="props" tabIndex={0} role="group" aria-label="Options">
      <table>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Description</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">
                {row.name}
                {row.required && (
                  <span className="props-required">required</span>
                )}
              </th>
              <td>{row.description}</td>
              <td className="mono">{row.type}</td>
              <td className="mono">{row.defaultValue ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
