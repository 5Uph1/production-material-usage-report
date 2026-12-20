export interface ReportRow {
  weekStart: string;
  machine: string;
  usage: string;
}

interface ReportTableProps {
  rows: ReportRow[];
}

export default function ReportTable({ rows }: ReportTableProps) {
  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            <th>Mesin</th>
            <th className="numeric">Pemakaian (ton)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.weekStart}-${row.machine}`}>
              <td>{row.machine}</td>
              <td className="numeric">{row.usage}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
