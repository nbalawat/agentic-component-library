import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../lib/cn';

export type ArtifactKind = 'doc' | 'sheet' | 'code' | 'folder' | 'image';
export type FolderEntry = { name: string; size?: string; modified?: string; kind?: string; files?: FolderEntry[] };
export type Artifact = {
  name: string;
  kind: ArtifactKind;
  body?: string;
  rows?: string[][];
  files?: Array<string | FolderEntry>;
  from?: string;
};

const COLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function colName(index: number) {
  return COLS[index] ?? String(index + 1);
}

function cellRef(row: number, col: number) {
  return `${colName(col)}${row + 1}`;
}

function parseRef(text: string) {
  const match = /^([A-Z]+)(\d+)$/.exec(text.trim().toUpperCase());
  if (!match) return null;
  const col = COLS.indexOf(match[1]);
  const row = Number(match[2]) - 1;
  if (col < 0 || row < 0) return null;
  return { row, col };
}

function numberAt(rows: string[][], row: number, col: number): number {
  const raw = rows[row]?.[col] ?? '';
  if (raw.startsWith('=')) return Number(evalFormula(raw, rows)) || 0;
  const value = Number(raw);
  return Number.isFinite(value) ? value : 0;
}

function rangeValues(rows: string[][], spec: string) {
  const [start, end] = spec.split(':');
  const a = parseRef(start);
  const b = parseRef(end ?? start);
  if (!a || !b) return [];
  const values: number[] = [];
  for (let row = Math.min(a.row, b.row); row <= Math.max(a.row, b.row); row += 1) {
    for (let col = Math.min(a.col, b.col); col <= Math.max(a.col, b.col); col += 1) {
      values.push(numberAt(rows, row, col));
    }
  }
  return values;
}

export function evalFormula(text: string, rows: string[][]): string {
  if (!text.startsWith('=')) return text;
  const body = text.slice(1).trim().toUpperCase();
  const call = /^([A-Z]+)\((.*)\)$/.exec(body);
  if (!call) return text;
  const [, fn, args] = call;
  const values = args.split(',').flatMap((part) => {
    const trimmed = part.trim();
    if (trimmed.includes(':') || parseRef(trimmed)) return rangeValues(rows, trimmed);
    const num = Number(trimmed);
    return Number.isFinite(num) ? [num] : [];
  });
  if (fn === 'SUM') return String(values.reduce((sum, n) => sum + n, 0));
  if (fn === 'AVERAGE') return values.length ? String(values.reduce((sum, n) => sum + n, 0) / values.length) : '0';
  if (fn === 'MIN') return String(Math.min(...values, 0));
  if (fn === 'MAX') return String(Math.max(...values, 0));
  if (fn === 'COUNT') return String(values.length);
  if (fn === 'ROUND') return String(Math.round(values[0] ?? 0));
  if (fn === 'IF') return values[0] ? String(values[1] ?? 0) : String(values[2] ?? 0);
  return text;
}

function ContextMenu({
  label,
  items,
  onClose,
}: {
  label: string;
  items: { label: string; icon: string; disabled?: boolean; run?: () => void; submenu?: { label: string; icon: string; run: () => void }[] }[];
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [sub, setSub] = useState(false);
  const current = items[index];
  return (
    <div
      role="menu"
      aria-label={label}
      tabIndex={0}
      className="absolute z-30 min-w-40 rounded-xl border bg-white p-1 text-sm shadow-md"
      onKeyDown={(event) => {
        if (event.key === 'Escape' || event.key === 'ArrowLeft') {
          event.preventDefault();
          if (sub) setSub(false);
          else onClose();
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setIndex((value) => Math.min(items.length - 1, value + 1));
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          setIndex((value) => Math.max(0, value - 1));
        }
        if (event.key === 'ArrowRight' && current?.submenu) {
          event.preventDefault();
          setSub(true);
        }
        if (event.key === 'Enter' && current && !current.disabled) {
          event.preventDefault();
          if (current.submenu) setSub(true);
          else {
            current.run?.();
            onClose();
          }
        }
      }}
      ref={(node) => node?.focus()}
    >
      {items.map((item, itemIndex) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          aria-disabled={item.disabled || undefined}
          className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1 text-left', itemIndex === index && 'bg-slate-100', item.disabled && 'text-slate-400')}
          onClick={() => {
            if (item.disabled) return;
            if (item.submenu) {
              setIndex(itemIndex);
              setSub(true);
              return;
            }
            item.run?.();
            onClose();
          }}
        >
          <span aria-hidden>{item.icon}</span>
          {item.label}
        </button>
      ))}
      {sub && current?.submenu ? (
        <div role="menu" aria-label={`${current.label} submenu`} className="mt-1 rounded-lg border p-1">
          {current.submenu.map((item) => (
            <button key={item.label} type="button" role="menuitem" className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left" onClick={() => { item.run(); onClose(); }}>
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SheetView({ artifact, onChange, onLive }: { artifact: Artifact; onChange: (next: Artifact) => void; onLive: (text: string) => void }) {
  const rows = artifact.rows ?? [['']];
  const [cell, setCell] = useState({ row: 0, col: 0 });
  const [anchor, setAnchor] = useState({ row: 0, col: 0 });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [bold, setBold] = useState<Record<string, boolean>>({});
  const [history, setHistory] = useState<string[][][]>([rows]);
  const [future, setFuture] = useState<string[][][]>([]);
  const [menu, setMenu] = useState(false);
  const [formulaPick, setFormulaPick] = useState(false);
  const gridRef = useRef<HTMLTableElement>(null);
  const cols = rows[0]?.length ?? 1;
  const activeId = `sheet-${artifact.name}-${cell.row}-${cell.col}`;

  const commit = (next: string[][]) => {
    setHistory((current) => [...current, next]);
    setFuture([]);
    onChange({ ...artifact, rows: next });
    onLive(`Updated ${cellRef(cell.row, cell.col)}`);
  };

  const write = (value: string) => {
    const next = rows.map((line, rowIndex) => line.map((item, colIndex) => (rowIndex === cell.row && colIndex === cell.col ? value : item)));
    commit(next);
    setEditing(false);
    setFormulaPick(false);
  };

  const move = (row: number, col: number, extend = false) => {
    const next = { row: Math.max(0, Math.min(rows.length - 1, row)), col: Math.max(0, Math.min(cols - 1, col)) };
    setCell(next);
    if (!extend) setAnchor(next);
    onLive(`${cellRef(next.row, next.col)} ${evalFormula(rows[next.row]?.[next.col] ?? '', rows)}`);
  };

  const selectionText = () => {
    const r1 = Math.min(anchor.row, cell.row);
    const r2 = Math.max(anchor.row, cell.row);
    const c1 = Math.min(anchor.col, cell.col);
    const c2 = Math.max(anchor.col, cell.col);
    return rows.slice(r1, r2 + 1).map((line) => line.slice(c1, c2 + 1).join('\t')).join('\n');
  };

  const onKey = (event: KeyboardEvent<HTMLTableElement>) => {
    const meta = event.metaKey || event.ctrlKey;
    if (editing) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setEditing(false);
        setFormulaPick(false);
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        write(draft);
        if (event.key === 'Tab') move(cell.row, cell.col + (event.shiftKey ? -1 : 1));
        else move(cell.row + (event.shiftKey ? -1 : 1), cell.col);
      }
      return;
    }
    if (event.key === 'F2') {
      event.preventDefault();
      setDraft(rows[cell.row]?.[cell.col] ?? '');
      setEditing(true);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      move(cell.row + (event.shiftKey ? -1 : 1), cell.col);
      return;
    }
    if (event.key === 'Tab') {
      if ((event.shiftKey && cell.col === 0) || (!event.shiftKey && cell.col === cols - 1)) return;
      event.preventDefault();
      move(cell.row, cell.col + (event.shiftKey ? -1 : 1));
      return;
    }
    if (event.key === 'ArrowDown') { event.preventDefault(); move(meta ? rows.length - 1 : cell.row + 1, cell.col, event.shiftKey); }
    if (event.key === 'ArrowUp') { event.preventDefault(); move(meta ? 0 : cell.row - 1, cell.col, event.shiftKey); }
    if (event.key === 'ArrowRight') { event.preventDefault(); move(cell.row, meta ? cols - 1 : cell.col + 1, event.shiftKey); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(cell.row, meta ? 0 : cell.col - 1, event.shiftKey); }
    if (meta && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      setAnchor({ row: 0, col: 0 });
      setCell({ row: rows.length - 1, col: cols - 1 });
      onLive('Selected all cells');
    }
    if (meta && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      void navigator.clipboard?.writeText(selectionText());
      onLive('Copied selection');
    }
    if (meta && event.key.toLowerCase() === 'x') {
      event.preventDefault();
      void navigator.clipboard?.writeText(selectionText());
      write('');
      onLive('Cut selection');
    }
    if (meta && event.key.toLowerCase() === 'v') {
      event.preventDefault();
      void navigator.clipboard?.readText?.().then((text) => {
        if (text) write(text.split('\n')[0]?.split('\t')[0] ?? text);
      });
    }
    if (meta && event.key.toLowerCase() === 'z' && event.shiftKey) {
      event.preventDefault();
      const next = future[future.length - 1];
      if (next) {
        setFuture((current) => current.slice(0, -1));
        setHistory((current) => [...current, next]);
        onChange({ ...artifact, rows: next });
        onLive('Redid the last change');
      }
    } else if (meta && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (history.length > 1) {
        const previous = history[history.length - 2];
        setFuture((current) => [...current, rows]);
        setHistory((current) => current.slice(0, -1));
        onChange({ ...artifact, rows: previous });
        onLive('Undid the last change');
      }
    }
    if (meta && event.key.toLowerCase() === 'b') {
      event.preventDefault();
      const key = cellRef(cell.row, cell.col);
      setBold((current) => ({ ...current, [key]: !current[key] }));
      onLive(`Bold ${key}`);
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      write('');
    }
    if ((event.key === 'F10' && event.shiftKey) || event.key === 'ContextMenu') {
      event.preventDefault();
      setMenu(true);
    }
    if (event.key.length === 1 && !meta && !event.altKey) {
      event.preventDefault();
      setDraft(event.key);
      setEditing(true);
      setFormulaPick(event.key === '=');
    }
  };

  return (
    <div className="relative overflow-auto">
      <div role="toolbar" aria-label={`${artifact.name} tools`} className="mb-2 flex gap-1">
        <button type="button" className="rounded-md border px-2 py-1 text-xs" tabIndex={0}>Bold</button>
        <button type="button" className="rounded-md border px-2 py-1 text-xs" tabIndex={-1}>Format</button>
      </div>
      <table
        ref={gridRef}
        role="grid"
        aria-label={artifact.name}
        aria-activedescendant={activeId}
        tabIndex={0}
        className="w-full text-left text-xs"
        onKeyDown={onKey}
        onContextMenu={(event) => {
          event.preventDefault();
          setMenu(true);
        }}
      >
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((item, colIndex) => {
                const active = cell.row === rowIndex && cell.col === colIndex;
                const selected = rowIndex >= Math.min(anchor.row, cell.row) && rowIndex <= Math.max(anchor.row, cell.row) && colIndex >= Math.min(anchor.col, cell.col) && colIndex <= Math.max(anchor.col, cell.col);
                const shown = evalFormula(item, rows);
                return (
                  <td
                    key={colIndex}
                    id={`sheet-${artifact.name}-${rowIndex}-${colIndex}`}
                    role="gridcell"
                    aria-selected={selected}
                    className={cn('border px-2 py-1', active && 'bg-blue-50', bold[cellRef(rowIndex, colIndex)] && 'font-semibold')}
                    onClick={() => {
                      if (formulaPick && editing) {
                        setDraft((current) => `${current}${cellRef(rowIndex, colIndex)}`);
                        return;
                      }
                      move(rowIndex, colIndex);
                    }}
                    onDoubleClick={() => {
                      setCell({ row: rowIndex, col: colIndex });
                      setDraft(item);
                      setEditing(true);
                    }}
                  >
                    {active && editing ? (
                      <input
                        aria-label={`${artifact.name} ${cellRef(rowIndex, colIndex)}`}
                        className="w-full bg-transparent"
                        autoFocus
                        value={draft}
                        onChange={(event) => {
                          setDraft(event.target.value);
                          setFormulaPick(event.target.value.startsWith('='));
                        }}
                        onBlur={() => write(draft)}
                      />
                    ) : shown}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {menu ? (
        <ContextMenu
          label="Cell actions"
          onClose={() => setMenu(false)}
          items={[
            { label: 'Copy', icon: '⧉', run: () => { void navigator.clipboard?.writeText(selectionText()); onLive('Copied selection'); } },
            { label: 'Clear', icon: '⌫', run: () => write('') },
            { label: 'Format', icon: 'B', submenu: [{ label: 'Bold', icon: 'B', run: () => setBold((current) => ({ ...current, [cellRef(cell.row, cell.col)]: true })) }] },
          ]}
        />
      ) : null}
    </div>
  );
}

function DocumentView({ artifact, onChange, onLive }: { artifact: Artifact; onChange: (next: Artifact) => void; onLive: (text: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const run = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    onLive(`Formatted ${artifact.name}`);
  };
  return (
    <div className="relative">
      <div role="toolbar" aria-label={`${artifact.name} tools`} className="mb-2 flex flex-wrap gap-1">
        {[
          { label: 'Bold', command: 'bold' },
          { label: 'Italic', command: 'italic' },
          { label: 'Underline', command: 'underline' },
          { label: 'Link', command: 'createLink' },
        ].map((item, index) => (
          <button key={item.label} type="button" tabIndex={index === 0 ? 0 : -1} className="rounded-md border px-2 py-1 text-xs" onClick={() => run(item.command, item.command === 'createLink' ? 'https://example.com' : undefined)}>
            {item.label}
          </button>
        ))}
      </div>
      <div
        ref={ref}
        role="textbox"
        aria-multiline="true"
        aria-label={artifact.name}
        tabIndex={0}
        className="min-h-32 whitespace-pre-wrap rounded-lg border p-2 text-sm"
        contentEditable
        suppressContentEditableWarning
        onKeyDown={(event) => {
          const meta = event.metaKey || event.ctrlKey;
          const key = event.key.toLowerCase();
          if (meta && key === 'b') { event.preventDefault(); run('bold'); }
          if (meta && key === 'i') { event.preventDefault(); run('italic'); }
          if (meta && key === 'u') { event.preventDefault(); run('underline'); }
          if (meta && event.shiftKey && key === 'x') { event.preventDefault(); run('strikeThrough'); }
          if (meta && key === 'e') { event.preventDefault(); run('insertHTML', `<code>${window.getSelection()?.toString() ?? ''}</code>`); }
          if (meta && key === 'k') { event.preventDefault(); run('createLink', 'https://example.com'); }
          if (meta && event.shiftKey && event.key === '7') { event.preventDefault(); run('insertOrderedList'); }
          if (meta && event.shiftKey && event.key === '8') { event.preventDefault(); run('insertUnorderedList'); }
          if (meta && event.shiftKey && event.key === '9') { event.preventDefault(); run('insertHTML', '<div>[ ] Checklist item</div>'); }
          if (meta && event.key === 'Enter') {
            event.preventDefault();
            const text = ref.current?.textContent ?? '';
            onChange({ ...artifact, body: text.replace('[ ]', '[x]') });
            onLive('Ticked a checklist item');
          }
          if (event.key === 'Tab') {
            event.preventDefault();
            run(event.shiftKey ? 'outdent' : 'indent');
          }
          if ((event.key === 'F10' && event.shiftKey) || event.key === 'ContextMenu') {
            event.preventDefault();
            setMenu(true);
          }
        }}
        onInput={(event) => {
          const text = event.currentTarget.textContent ?? '';
          if (text.startsWith('# ')) onChange({ ...artifact, body: text.slice(2) });
          if (text.startsWith('- ') || text.startsWith('1. ') || text.startsWith('[ ] ') || text.startsWith('> ')) onLive('Formatted the line');
        }}
        onBlur={(event) => onChange({ ...artifact, body: event.currentTarget.textContent ?? '' })}
        onContextMenu={(event) => {
          event.preventDefault();
          setMenu(true);
        }}
      >
        {artifact.body}
      </div>
      {menu ? (
        <ContextMenu
          label="Document actions"
          onClose={() => setMenu(false)}
          items={[
            { label: 'Bold', icon: 'B', run: () => run('bold') },
            { label: 'Link', icon: '↗', run: () => run('createLink', 'https://example.com') },
          ]}
        />
      ) : null}
    </div>
  );
}

function asEntries(files: Artifact['files']): FolderEntry[] {
  return (files ?? []).map((file) => (typeof file === 'string' ? { name: file, kind: file.includes('.') ? 'file' : 'folder' } : file));
}

function FolderView({
  artifact,
  onChange,
  onOpenFile,
  onLive,
}: {
  artifact: Artifact;
  onChange: (next: Artifact) => void;
  onOpenFile: (name: string) => void;
  onLive: (text: string) => void;
}) {
  const [path, setPath] = useState<string[]>([]);
  const [future, setFuture] = useState<string[][]>([]);
  const [view, setView] = useState<'list' | 'icons'>('list');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const [quick, setQuick] = useState<FolderEntry | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const typed = useRef('');

  const entries = useMemo(() => {
    let current = asEntries(artifact.files);
    for (const part of path) current = asEntries(current.find((item) => item.name === part)?.files);
    return current.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  }, [artifact.files, path, query]);

  const openItem = (item: FolderEntry) => {
    if (item.kind === 'folder' || item.files || !item.name.includes('.')) {
      setPath((current) => [...current, item.name]);
      setFuture([]);
      setSelected([]);
      setActive(0);
      onLive(`Opened folder ${item.name}`);
      return;
    }
    onOpenFile(item.name);
  };

  const updateFiles = (next: FolderEntry[]) => {
    onChange({ ...artifact, files: next });
  };

  return (
    <div className="relative">
      <div role="toolbar" aria-label={`${artifact.name} tools`} className="mb-2 flex flex-wrap gap-1">
        <button type="button" className="rounded-md border px-2 py-1 text-xs" tabIndex={0} onClick={() => setView('list')}>List</button>
        <button type="button" className="rounded-md border px-2 py-1 text-xs" tabIndex={-1} onClick={() => setView('icons')}>Icons</button>
        <button type="button" className="rounded-md border px-2 py-1 text-xs" tabIndex={-1} onClick={() => { setPath((current) => current.slice(0, -1)); }}>Up</button>
        <button type="button" className="rounded-md border px-2 py-1 text-xs" tabIndex={-1} onClick={() => setSearchOpen(true)}>Search</button>
      </div>
      {searchOpen ? <input aria-label={`Search ${artifact.name}`} className="mb-2 h-8 w-full rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} autoFocus /> : null}
      <ul
        role="listbox"
        aria-multiselectable="true"
        aria-label={artifact.name}
        tabIndex={0}
        className={cn(view === 'icons' ? 'grid grid-cols-3 gap-2 text-sm' : 'space-y-1 text-sm')}
        onKeyDown={(event) => {
          const meta = event.metaKey || event.ctrlKey;
          if (event.key === 'ArrowDown') { event.preventDefault(); setActive((value) => Math.min(entries.length - 1, value + 1)); if (!event.shiftKey) setSelected([entries[Math.min(entries.length - 1, active + 1)]?.name].filter(Boolean)); else setSelected((current) => [...new Set([...current, entries[Math.min(entries.length - 1, active + 1)]?.name].filter(Boolean))]); }
          if (event.key === 'ArrowUp') { event.preventDefault(); setActive((value) => Math.max(0, value - 1)); if (!event.shiftKey) setSelected([entries[Math.max(0, active - 1)]?.name].filter(Boolean)); }
          if (meta && event.key.toLowerCase() === 'a') { event.preventDefault(); setSelected(entries.map((item) => item.name)); }
          if (event.key === 'Enter') { event.preventDefault(); const item = entries[active]; if (item) openItem(item); }
          if (event.key === ' ') { event.preventDefault(); setQuick(entries[active] ?? null); }
          if (meta && event.key === '[') { event.preventDefault(); setPath((current) => current.slice(0, -1)); }
          if (meta && event.key === ']') { event.preventDefault(); const next = future[0]; if (next) { setPath(next); setFuture((current) => current.slice(1)); } }
          if (meta && event.key === 'ArrowUp') { event.preventDefault(); setPath((current) => current.slice(0, -1)); }
          if (event.key === 'F2') { event.preventDefault(); setRenaming(entries[active]?.name ?? null); }
          if (meta && event.key.toLowerCase() === 'd') {
            event.preventDefault();
            const item = entries[active];
            if (item) updateFiles([...asEntries(artifact.files), { ...item, name: `${item.name} copy` }]);
          }
          if (meta && event.key === 'Backspace') {
            event.preventDefault();
            updateFiles(asEntries(artifact.files).filter((item) => !selected.includes(item.name) && item.name !== entries[active]?.name));
            onLive('Moved to trash');
          }
          if (meta && event.shiftKey && event.key.toLowerCase() === 'n') {
            event.preventDefault();
            updateFiles([...asEntries(artifact.files), { name: 'New folder', kind: 'folder', files: [] }]);
          }
          if (meta && event.key === '1') { event.preventDefault(); setView('list'); }
          if (meta && event.key === '2') { event.preventDefault(); setView('icons'); }
          if (meta && event.key.toLowerCase() === 'f') { event.preventDefault(); setSearchOpen(true); }
          if ((event.key === 'F10' && event.shiftKey) || event.key === 'ContextMenu') { event.preventDefault(); setMenu(true); }
          if (event.key.length === 1 && !meta) {
            typed.current += event.key.toLowerCase();
            const index = entries.findIndex((item) => item.name.toLowerCase().startsWith(typed.current));
            if (index >= 0) {
              setActive(index);
              setSelected([entries[index].name]);
            }
            window.setTimeout(() => { typed.current = ''; }, 700);
          }
        }}
      >
        {entries.map((item, index) => (
          <li
            key={item.name}
            role="option"
            aria-selected={selected.includes(item.name) || index === active}
            className={cn('rounded-md px-2 py-1', (selected.includes(item.name) || index === active) && 'bg-blue-50')}
            onClick={(event) => {
              setActive(index);
              setSelected(event.metaKey || event.ctrlKey ? [...selected, item.name] : [item.name]);
            }}
            onDoubleClick={() => openItem(item)}
          >
            {renaming === item.name ? (
              <input
                aria-label={`Rename ${item.name}`}
                defaultValue={item.name}
                autoFocus
                onBlur={(event) => {
                  updateFiles(asEntries(artifact.files).map((entry) => (entry.name === item.name ? { ...entry, name: event.target.value } : entry)));
                  setRenaming(null);
                }}
              />
            ) : item.name}
          </li>
        ))}
      </ul>
      {quick ? (
        <div role="dialog" aria-label={`Quick Look ${quick.name}`} className="mt-2 rounded-xl border p-3 text-sm">
          <p className="font-medium">{quick.name}</p>
          <p className="text-slate-500">{quick.kind ?? 'file'} · {quick.size ?? '12 KB'}</p>
          <button type="button" className="mt-2 text-xs underline" onClick={() => setQuick(null)}>Close Quick Look</button>
        </div>
      ) : null}
      {menu ? (
        <ContextMenu
          label="Folder actions"
          onClose={() => setMenu(false)}
          items={[
            { label: 'Open', icon: '↗', run: () => entries[active] && openItem(entries[active]) },
            { label: 'Rename', icon: '✎', run: () => setRenaming(entries[active]?.name ?? null) },
            { label: 'Move to trash', icon: '⌫', disabled: !entries[active], run: () => updateFiles(asEntries(artifact.files).filter((item) => item.name !== entries[active]?.name)) },
          ]}
        />
      ) : null}
    </div>
  );
}

export function ArtifactView({
  artifact,
  onChange,
  onOpenFile,
  onLive,
}: {
  artifact: Artifact;
  onChange: (next: Artifact) => void;
  onOpenFile: (name: string) => void;
  onLive: (text: string) => void;
}) {
  useEffect(() => undefined, [artifact.name]);
  if (artifact.kind === 'sheet') return <SheetView artifact={artifact} onChange={onChange} onLive={onLive} />;
  if (artifact.kind === 'folder') return <FolderView artifact={artifact} onChange={onChange} onOpenFile={onOpenFile} onLive={onLive} />;
  if (artifact.kind === 'code') {
    return (
      <div>
        <div role="toolbar" aria-label={`${artifact.name} tools`} className="mb-2 flex gap-1">
          <button type="button" className="rounded-md border px-2 py-1 text-xs" tabIndex={0}>Copy</button>
        </div>
        <pre className="overflow-auto rounded-lg bg-slate-50 p-2 text-xs" tabIndex={0} onContextMenu={(event) => event.preventDefault()}>{artifact.body}</pre>
      </div>
    );
  }
  if (artifact.kind === 'image') {
    return (
      <div role="img" aria-label={artifact.name} className="grid grid-cols-6 gap-1">
        {Array.from({ length: 24 }, (_, index) => <span key={index} className="h-8 rounded bg-slate-200" />)}
      </div>
    );
  }
  return <DocumentView artifact={artifact} onChange={onChange} onLive={onLive} />;
}

export const DEFAULT_ARTIFACTS: Record<string, Artifact> = {
  'geo.md': { name: 'geo.md', kind: 'doc', body: 'Generative Engine Optimization\n\nHow assistants cite sources, and what a page needs so a model can quote it.\n\n- [ ] Name the claim in the first sentence\n- [x] Link the primary source' },
  'tokens.md': { name: 'tokens.md', kind: 'doc', body: 'Design tokens – naming guide\n\nUse role, then property, then state. Keep names stable when the palette changes.' },
  'checklist.csv': { name: 'checklist.csv', kind: 'sheet', rows: [['Item', 'Owner', 'Done'], ['Launch post', 'Writer', 'No'], ['Pricing page', 'Builder', 'Yes'], ['Support macros', 'Support', 'No']] },
  'budget.csv': { name: 'budget.csv', kind: 'sheet', rows: [['Line', 'Amount'], ['Ads', '12000'], ['Events', '8000'], ['Total', '=SUM(B2:B3)']] },
  'board-memo.md': { name: 'board-memo.md', kind: 'doc', body: 'Q3 board update draft\n\nRevenue grew 12% this quarter, led by the enterprise plan.' },
  'pricing.csv': { name: 'pricing.csv', kind: 'sheet', rows: [['Plan', 'Price'], ['Starter', '29'], ['Growth', '79']] },
  research: { name: 'research', kind: 'folder', files: [{ name: 'geo.md', kind: 'file' }, { name: 'tokens.md', kind: 'file' }, { name: 'notes', kind: 'folder', files: [{ name: 'board-memo.md', kind: 'file' }] }] },
  notes: { name: 'notes', kind: 'folder', files: [{ name: 'board-memo.md', kind: 'file' }] },
  'run.ts': { name: 'run.ts', kind: 'code', body: 'export function run() {\n  return "ready";\n}' },
};
