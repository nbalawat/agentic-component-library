import { KeyboardEvent, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

export type DataColumn = {
  key: string;
  label: string;
  icon?: string;
  width?: number;
  type?: 'title' | 'tag' | 'link' | 'number' | 'text';
  editable?: boolean;
  options?: string[];
  format?: 'general' | 'number' | 'percent' | 'currency';
};
export type DataRow = { id: string; logo?: string } & Record<string, string | number>;
export type TagTone = 'blue' | 'violet' | 'pink' | 'green' | 'amber' | 'gray';

const SAMPLE_COLUMNS: DataColumn[] = [
  { key: 'tool', label: 'Tool', type: 'title' },
  { key: 'category', label: 'Category', type: 'tag', options: ['Design', 'Issue tracking', 'Hosting', 'Website', 'Video'] },
  { key: 'website', label: 'Website', type: 'link' },
  { key: 'renews', label: 'Renews', type: 'text' },
];
const SAMPLE_ROWS: DataRow[] = [
  { id: 'figma', tool: 'Figma', category: 'Design', website: 'figma.com', renews: 'Mar 12, 2026' },
  { id: 'linear', tool: 'Linear', category: 'Issue tracking', website: 'linear.app', renews: 'Jan 4, 2026' },
  { id: 'vercel', tool: 'Vercel', category: 'Hosting', website: 'vercel.com', renews: 'Aug 21, 2026' },
  { id: 'framer', tool: 'Framer', category: 'Website', website: 'framer.com', renews: 'May 2, 2026' },
  { id: 'loom', tool: 'Loom', category: 'Video', website: 'loom.com', renews: 'Nov 18, 2026' },
];
const TONE: Record<TagTone, string> = {
  blue: 'bg-blue-50 text-blue-800',
  violet: 'bg-violet-50 text-violet-800',
  pink: 'bg-pink-50 text-pink-800',
  green: 'bg-emerald-50 text-emerald-800',
  amber: 'bg-amber-50 text-amber-800',
  gray: 'bg-slate-100 text-slate-700',
};

function cellId(row: number, col: number) {
  return `cell-${row}-${col}`;
}

function formatValue(column: DataColumn, value: string | number | undefined) {
  if (value == null || value === '') return '–';
  if (column.type === 'number' || column.format === 'number') {
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value);
    const text = Math.abs(num).toLocaleString();
    return num < 0 ? `−${text}` : text;
  }
  return String(value);
}

export function DataTable({
  title = 'Design Stack',
  icon,
  columns,
  rows,
  tagTones,
  editable = true,
  onRowsChange,
  onSelectionChange,
  className,
}: {
  title?: string;
  icon?: React.ReactNode;
  columns?: DataColumn[];
  rows?: DataRow[];
  tagTones?: Record<string, TagTone>;
  editable?: boolean;
  onRowsChange?: (rows: DataRow[]) => void;
  onSelectionChange?: (ids: string[]) => void;
  className?: string;
}) {
  const cols = columns?.length ? columns : SAMPLE_COLUMNS;
  const source = rows?.length ? rows : SAMPLE_ROWS;
  const [internal, setInternal] = useState(source);
  const data = onRowsChange && rows ? rows : internal;
  const [sort, setSort] = useState<{ key: string; dir: 'ascending' | 'descending' } | null>(null);
  const [active, setActive] = useState({ row: 0, col: 0 });
  const [anchor, setAnchor] = useState({ row: 0, col: 0 });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [checked, setChecked] = useState<string[]>([]);
  const [history, setHistory] = useState<DataRow[][]>([]);
  const [future, setFuture] = useState<DataRow[][]>([]);
  const [live, setLive] = useState('');
  const gridRef = useRef<HTMLTableElement>(null);
  const sorted = useMemo(() => {
    if (!sort) return data;
    return [...data].sort((a, b) => {
      const result = String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''), undefined, { numeric: true });
      return sort.dir === 'ascending' ? result : -result;
    });
  }, [data, sort]);

  const commit = (next: DataRow[], announce?: string) => {
    setHistory((items) => [...items.slice(-99), data]);
    setFuture([]);
    if (onRowsChange) onRowsChange(next);
    else setInternal(next);
    if (announce) setLive(announce);
  };

  const selectedRange = () => {
    const rowStart = Math.min(anchor.row, active.row);
    const rowEnd = Math.max(anchor.row, active.row);
    const colStart = Math.min(anchor.col, active.col);
    const colEnd = Math.max(anchor.col, active.col);
    return { rowStart, rowEnd, colStart, colEnd };
  };

  const inRange = (row: number, col: number) => {
    const range = selectedRange();
    return row >= range.rowStart && row <= range.rowEnd && col >= range.colStart && col <= range.colEnd;
  };

  const writeCell = (rowIndex: number, colIndex: number, value: string) => {
    const row = sorted[rowIndex];
    const column = cols[colIndex];
    if (!row || !column || column.editable === false || !editable) return;
    commit(data.map((item) => item.id === row.id ? { ...item, [column.key]: value } : item), `Updated ${column.label}`);
  };

  const clearSelection = () => {
    if (!editable) return;
    const range = selectedRange();
    const ids = new Set(sorted.slice(range.rowStart, range.rowEnd + 1).map((row) => row.id));
    const keys = cols.slice(range.colStart, range.colEnd + 1).filter((column) => column.editable !== false).map((column) => column.key);
    commit(data.map((item) => ids.has(item.id) ? keys.reduce((next, key) => ({ ...next, [key]: '' }), item) : item), 'Cleared selection');
  };

  const copySelection = async () => {
    const range = selectedRange();
    const text = sorted.slice(range.rowStart, range.rowEnd + 1).map((row) => cols.slice(range.colStart, range.colEnd + 1).map((column) => String(row[column.key] ?? '')).join('\t')).join('\n');
    try { await navigator.clipboard.writeText(text); } catch { /* jsdom may lack clipboard */ }
    setLive('Copied selection');
    return text;
  };

  const pasteText = (text: string) => {
    if (!editable) return;
    const lines = text.replace(/\r/g, '').split('\n').filter((line, index, all) => line.length || index < all.length - 1);
    const next = data.map((row) => ({ ...row }));
    lines.forEach((line, rowOffset) => {
      const target = sorted[active.row + rowOffset];
      if (!target) return;
      const current = next.find((row) => row.id === target.id);
      if (!current) return;
      line.split('\t').forEach((value, colOffset) => {
        const column = cols[active.col + colOffset];
        if (column && column.editable !== false) current[column.key] = value;
      });
    });
    commit(next, 'Pasted selection');
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setFuture((items) => [...items, data]);
    setHistory((items) => items.slice(0, -1));
    if (onRowsChange) onRowsChange(last);
    else setInternal(last);
    setLive('Undo');
  };

  const redo = () => {
    const next = future[future.length - 1];
    if (!next) return;
    setHistory((items) => [...items, data]);
    setFuture((items) => items.slice(0, -1));
    if (onRowsChange) onRowsChange(next);
    else setInternal(next);
    setLive('Redo');
  };

  const toggleRow = (id: string) => {
    const next = checked.includes(id) ? checked.filter((item) => item !== id) : [...checked, id];
    setChecked(next);
    onSelectionChange?.(next);
  };

  const allChecked = sorted.length > 0 && sorted.every((row) => checked.includes(row.id));
  const someChecked = sorted.some((row) => checked.includes(row.id));

  const startEdit = (seed?: string) => {
    if (!editable) return;
    const column = cols[active.col];
    const row = sorted[active.row];
    if (!column || !row || column.editable === false) return;
    setDraft(seed ?? String(row[column.key] ?? ''));
    setEditing(true);
  };

  const onKey = (event: KeyboardEvent<HTMLTableElement>) => {
    const meta = event.metaKey || event.ctrlKey;
    if (editing) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setEditing(false);
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        writeCell(active.row, active.col, draft);
        setEditing(false);
        setActive((cell) => ({ ...cell, row: Math.min(sorted.length - 1, cell.row + 1) }));
        setAnchor((cell) => ({ ...cell, row: Math.min(sorted.length - 1, cell.row + 1) }));
      }
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const next = { ...active };
      if (event.key === 'ArrowDown') next.row = meta ? sorted.length - 1 : Math.min(sorted.length - 1, active.row + 1);
      if (event.key === 'ArrowUp') next.row = meta ? 0 : Math.max(0, active.row - 1);
      if (event.key === 'ArrowRight') next.col = meta ? cols.length - 1 : Math.min(cols.length - 1, active.col + 1);
      if (event.key === 'ArrowLeft') next.col = meta ? 0 : Math.max(0, active.col - 1);
      setActive(next);
      if (!event.shiftKey) setAnchor(next);
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const next = { ...active };
      if (event.shiftKey) {
        if (next.col > 0) next.col -= 1;
        else if (next.row > 0) { next.row -= 1; next.col = cols.length - 1; }
      } else if (next.col < cols.length - 1) next.col += 1;
      else if (next.row < sorted.length - 1) { next.row += 1; next.col = 0; }
      setActive(next);
      setAnchor(next);
      return;
    }
    if (event.key === 'Enter' || event.key === 'F2') {
      event.preventDefault();
      startEdit();
      return;
    }
    if (event.key === 'Escape') {
      setAnchor(active);
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      clearSelection();
      return;
    }
    if (meta && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      setAnchor({ row: 0, col: 0 });
      setActive({ row: Math.max(0, sorted.length - 1), col: Math.max(0, cols.length - 1) });
      return;
    }
    if (meta && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      void copySelection();
      return;
    }
    if (meta && event.key.toLowerCase() === 'x') {
      event.preventDefault();
      void copySelection().then(() => clearSelection());
      return;
    }
    if (meta && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
      return;
    }
    if (event.key.length === 1 && !meta && editable) {
      event.preventDefault();
      startEdit(event.key);
    }
  };

  return (
    <div className={cn('overflow-hidden rounded-xl border bg-white dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">{icon}{title}</h2>
        {editable ? (
          <button
            type="button"
            className="rounded-md border px-2 py-1 text-xs"
            onClick={() => commit([...data, { id: `row-${data.length + 1}`, ...Object.fromEntries(cols.map((column) => [column.key, ''])) }], 'Added row')}
          >
            Add row
          </button>
        ) : <p className="text-xs text-slate-500">Read only</p>}
      </div>
      <div className="overflow-auto">
        <table
          ref={gridRef}
          role="grid"
          aria-label={title}
          aria-activedescendant={cellId(active.row, active.col)}
          tabIndex={0}
          className="w-full min-w-[32rem] text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
          onKeyDown={onKey}
          onPaste={(event) => {
            if (!editable) return;
            event.preventDefault();
            pasteText(event.clipboardData.getData('text/plain'));
          }}
        >
          <thead>
            <tr>
              <th className="border-b px-3 py-2">
                <input
                  type="checkbox"
                  aria-label="Select all rows"
                  checked={allChecked}
                  ref={(node) => { if (node) node.indeterminate = someChecked && !allChecked; }}
                  onChange={() => {
                    const next = allChecked ? [] : sorted.map((row) => row.id);
                    setChecked(next);
                    onSelectionChange?.(next);
                  }}
                />
              </th>
              {cols.map((column) => (
                <th key={column.key} className="border-b px-3 py-2" aria-sort={sort?.key === column.key ? sort.dir : 'none'} style={column.width ? { width: column.width } : undefined}>
                  <button
                    type="button"
                    onClick={() => {
                      setSort((current) => current?.key === column.key ? { key: column.key, dir: current.dir === 'ascending' ? 'descending' : 'ascending' } : { key: column.key, dir: 'ascending' });
                      setLive(`Sorted by ${column.label}`);
                    }}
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
                <td role="gridcell" className="border-b px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label={`Select ${String(row[cols[0]?.key] ?? row.id)}`}
                    checked={checked.includes(row.id)}
                    onChange={() => toggleRow(row.id)}
                  />
                </td>
                {cols.map((column, colIndex) => {
                  const selected = inRange(rowIndex, colIndex);
                  const current = active.row === rowIndex && active.col === colIndex;
                  const value = row[column.key];
                  return (
                    <td
                      key={column.key}
                      id={cellId(rowIndex, colIndex)}
                      role="gridcell"
                      aria-selected={selected}
                      className={cn('border-b px-3 py-2', selected && 'bg-blue-50 dark:bg-slate-800', current && 'ring-1 ring-inset ring-accent')}
                      onClick={(event) => {
                        setActive({ row: rowIndex, col: colIndex });
                        if (!event.shiftKey) setAnchor({ row: rowIndex, col: colIndex });
                        gridRef.current?.focus();
                      }}
                      onDoubleClick={() => startEdit()}
                    >
                      {current && editing && editable ? (
                        <input
                          aria-label={`${column.label} ${row.id}`}
                          className="w-full bg-transparent"
                          autoFocus
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          onBlur={() => { writeCell(rowIndex, colIndex, draft); setEditing(false); }}
                        />
                      ) : column.type === 'tag' ? (
                        <span className={cn('rounded-full px-2 py-0.5 text-xs', TONE[tagTones?.[String(value)] ?? 'gray'])}>{formatValue(column, value)}</span>
                      ) : column.type === 'link' ? (
                        <span className="text-blue-700 underline">{formatValue(column, value)}</span>
                      ) : (
                        <span>{formatValue(column, value)}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            )) : (
              <tr><td role="gridcell" className="px-3 py-4 text-slate-500" colSpan={cols.length + 1}>No rows yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="px-3 py-2 text-xs text-slate-500">{editable ? 'Double-click a cell to edit' : 'Selection and copy stay available'}</p>
      <p className="sr-only" aria-live="polite">{live}</p>
    </div>
  );
}
