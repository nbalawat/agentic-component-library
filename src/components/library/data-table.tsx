import { KeyboardEvent, useMemo, useState } from 'react';
import { cn } from '../../lib/cn';

export type DataColumn = { key: string; label: string };
export type DataRow = { id: string } & Record<string, string | number>;

export function DataTable({
  title = 'Table',
  columns,
  rows,
  editable = true,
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
  const [sort, setSort] = useState<{ key: string; dir: 'ascending' | 'descending' } | null>(null);
  const [active, setActive] = useState({ row: 0, col: 0 });
  const [editing, setEditing] = useState(false);
  const [history, setHistory] = useState<DataRow[][]>([]);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    return [...rows].sort((a, b) => {
      const result = String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''), undefined, { numeric: true });
      return sort.dir === 'ascending' ? result : -result;
    });
  }, [rows, sort]);

  const write = (rowId: string, key: string, value: string) => {
    setHistory((items) => [...items, rows]);
    onRowsChange?.(rows.map((item) => item.id === rowId ? { ...item, [key]: value } : item));
  };

  const onKey = (event: KeyboardEvent<HTMLTableElement>) => {
    if (editing) {
      if (event.key === 'Escape') setEditing(false);
      return;
    }
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((cell) => ({ ...cell, row: Math.min(sorted.length - 1, cell.row + 1) })); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive((cell) => ({ ...cell, row: Math.max(0, cell.row - 1) })); }
    if (event.key === 'ArrowRight' || (event.key === 'Tab' && !event.shiftKey)) { event.preventDefault(); setActive((cell) => ({ ...cell, col: Math.min(columns.length - 1, cell.col + 1) })); }
    if (event.key === 'ArrowLeft' || (event.key === 'Tab' && event.shiftKey)) { event.preventDefault(); setActive((cell) => ({ ...cell, col: Math.max(0, cell.col - 1) })); }
    if ((event.key === 'Enter' || event.key === 'F2') && editable) { event.preventDefault(); setEditing(true); }
    if ((event.metaKey || event.ctrlKey) && event.key === 'z') {
      event.preventDefault();
      const last = history[history.length - 1];
      if (last) {
        onRowsChange?.(last);
        setHistory((items) => items.slice(0, -1));
      }
    }
  };

  return (
    <div className={cn('overflow-auto rounded-xl border', className)}>
      <table className="w-full min-w-[32rem] text-left text-sm" aria-label={title} tabIndex={0} onKeyDown={onKey}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="border-b px-3 py-2" aria-sort={sort?.key === column.key ? sort.dir : 'none'}>
                <button
                  type="button"
                  onClick={() => setSort((current) => current?.key === column.key ? { key: column.key, dir: current.dir === 'ascending' ? 'descending' : 'ascending' } : { key: column.key, dir: 'ascending' })}
                >
                  {column.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.length ? sorted.map((row, rowIndex) => (
            <tr key={row.id}>
              {columns.map((column, colIndex) => {
                const selected = active.row === rowIndex && active.col === colIndex;
                return (
                  <td
                    key={column.key}
                    className={cn('border-b px-3 py-2', selected && 'bg-blue-50')}
                    aria-current={selected ? 'true' : undefined}
                    onClick={() => setActive({ row: rowIndex, col: colIndex })}
                    onDoubleClick={() => editable && setEditing(true)}
                  >
                    {selected && editing && editable ? (
                      <input
                        aria-label={`${column.label} ${row.id}`}
                        className="w-full bg-transparent"
                        autoFocus
                        value={String(row[column.key] ?? '')}
                        onChange={(event) => write(row.id, column.key, event.target.value)}
                        onBlur={() => setEditing(false)}
                      />
                    ) : (
                      <span>{String(row[column.key] ?? '–')}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          )) : (
            <tr><td className="px-3 py-4 text-slate-500" colSpan={columns.length}>No rows yet</td></tr>
          )}
        </tbody>
      </table>
      <p className="px-3 py-2 text-xs text-slate-500">{editable ? 'Double-click a cell to edit' : 'Read only'}</p>
    </div>
  );
}
