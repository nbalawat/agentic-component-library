import { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';

export type DataColumn = { key: string; label: string };
export type DataRow = { id: string } & Record<string, string | number>;

export function DataTable({
  title = 'Table',
  columns,
  rows,
  onRowsChange,
  className,
}: {
  title?: string;
  columns: DataColumn[];
  rows: DataRow[];
  editable?: boolean;
  onRowsChange?: (rows: DataRow[]) => void;
  className?: string;
}) {
  const [sort, setSort] = useState<string | null>(null);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    return [...rows].sort((a, b) => String(a[sort]).localeCompare(String(b[sort])));
  }, [rows, sort]);
  return (
    <div className={cn('overflow-auto rounded-xl border', className)}>
      <table className="w-full text-left text-sm" aria-label={title}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="border-b px-3 py-2">
                <button type="button" onClick={() => setSort(column.key)}>{column.label}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={row.id}>
              {columns.map((column) => (
                <td key={column.key} className="border-b px-3 py-2">
                  <input
                    aria-label={`${column.label} ${row.id}`}
                    className="w-full bg-transparent"
                    value={String(row[column.key] ?? '')}
                    onChange={(event) => {
                      onRowsChange?.(rows.map((item) => item.id === row.id ? { ...item, [column.key]: event.target.value } : item));
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
