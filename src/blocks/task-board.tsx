import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { Card } from '../components/library/card';
import { Dialog } from '../components/library/dialog';
import { EmptyState } from '../components/library/empty-state';
import { cn } from '../lib/cn';
import { usePrefersReducedMotion } from '../lib/motion';

export type Task = {
  key: string;
  title: string;
  status: string;
  priority?: number;
  estimate?: string;
  labels?: string[];
  assignee?: string;
  dueIn?: number;
  created?: string;
  starred?: boolean;
};

export type TaskBoardProps = {
  tasks: Task[];
  statuses: { id: string; label: string }[];
  labels: { id: string; label: string; color?: string }[];
  people: { id: string; name: string }[];
  path?: string[];
  onChange?: (tasks: Task[]) => void;
  className?: string;
};

export function TaskBoard({ tasks, statuses, labels, people, path, onChange, className }: TaskBoardProps) {
  const [query, setQuery] = useState('');
  const [labelFilter, setLabelFilter] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterIndex, setFilterIndex] = useState(0);
  const [compact, setCompact] = useState(false);
  const [starred, setStarred] = useState(false);
  const [shown, setShown] = useState<Record<string, number>>({});
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const filterList = useRef<HTMLUListElement>(null);
  const board = useRef<HTMLElement>(null);
  const restoreFocus = useRef<string | null>(null);
  useEffect(() => {
    if (filterOpen) filterList.current?.focus();
  }, [filterOpen]);
  useEffect(() => {
    if (!restoreFocus.current) return;
    board.current?.querySelector<HTMLElement>(`[data-task="${restoreFocus.current}"]`)?.focus();
    restoreFocus.current = null;
  }, [tasks]);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ status: string; title: string } | null>(null);
  const visible = useMemo(
    () => tasks.filter((task) => task.title.toLowerCase().includes(query.toLowerCase()) && (!labelFilter || task.labels?.includes(labelFilter)) && (!starred || task.starred)),
    [tasks, query, labelFilter, starred],
  );
  const open = tasks.find((task) => task.key === openKey) ?? null;

  const update = (next: Task[]) => onChange?.(next);

  return (
    <section ref={board} aria-label="Task board" className={cn('space-y-3 dark:text-slate-100', className)}>
      {path?.length ? (
        <nav aria-label="Board path" className="text-sm text-slate-500">
          {path.map((part, index) => (
            <span key={part}>
              {index ? ' / ' : ''}
              <span aria-current={index === path.length - 1 ? 'page' : undefined}>{part}</span>
            </span>
          ))}
        </nav>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <input aria-label="Search tasks" placeholder="Search tasks" className="h-9 rounded-md border px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="relative">
          <Button
            variant="secondary"
            aria-haspopup="listbox"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((value) => !value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                setFilterOpen(true);
              }
            }}
          >
            Filter
          </Button>
          {filterOpen ? (
            <ul
              ref={filterList}
              role="listbox"
              tabIndex={0}
              aria-label="Filter by label"
              className="absolute z-10 mt-1 min-w-36 rounded-md border bg-white p-1 shadow"
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') { event.preventDefault(); setFilterIndex((value) => Math.min(labels.length, value + 1)); }
                if (event.key === 'ArrowUp') { event.preventDefault(); setFilterIndex((value) => Math.max(0, value - 1)); }
                if (event.key === 'Home') { event.preventDefault(); setFilterIndex(0); }
                if (event.key === 'End') { event.preventDefault(); setFilterIndex(labels.length); }
                if (event.key === 'Enter') {
                  event.preventDefault();
                  setLabelFilter(filterIndex === 0 ? null : labels[filterIndex - 1]?.id ?? null);
                  setFilterOpen(false);
                }
                if (event.key === 'Escape') { event.preventDefault(); setFilterOpen(false); }
              }}
            >
              <li role="presentation">
                <button type="button" role="option" aria-selected={!labelFilter} className={cn('block w-full rounded px-2 py-1 text-left text-sm', filterIndex === 0 && 'bg-slate-100')} onClick={() => { setLabelFilter(null); setFilterOpen(false); }}>All labels</button>
              </li>
              {labels.map((label, index) => (
                <li key={label.id} role="presentation">
                  <button type="button" role="option" aria-selected={labelFilter === label.id} className={cn('block w-full rounded px-2 py-1 text-left text-sm', filterIndex === index + 1 && 'bg-slate-100')} onClick={() => { setLabelFilter(label.id); setFilterOpen(false); }}>{label.label}</button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <Button variant="secondary" aria-pressed={compact} onClick={() => setCompact((value) => !value)}>Compact</Button>
        <Button variant="secondary" aria-pressed={starred} className={starred ? 'bg-slate-900 text-white' : undefined} onClick={() => setStarred((value) => !value)}>Starred</Button>
      </div>
      {starred && !visible.length ? <EmptyState title="No starred tasks" description="Star a task to keep it in this view." /> : null}
      <div className="flex gap-3 overflow-x-auto">
        {statuses.map((status) => {
          const column = visible.filter((task) => task.status === status.id);
          return (
            <div
              key={status.id}
              className={cn('w-64 shrink-0 rounded-xl bg-slate-50 p-2', dropTarget === status.id && 'bg-slate-200')}
              onDragOver={(event) => { event.preventDefault(); setDropTarget(status.id); }}
              onDragLeave={() => setDropTarget((current) => (current === status.id ? null : current))}
              onDrop={(event) => {
                const key = event.dataTransfer.getData('text/plain');
                setDropTarget(null);
                update(tasks.map((task) => (task.key === key ? { ...task, status: status.id } : task)));
              }}
            >
              <h3 className="mb-2 flex justify-between text-sm font-medium">{status.label}<span>{column.length}</span></h3>
              <div className="space-y-2">
                {column.slice(0, shown[status.id] ?? 50).map((task, taskIndex) => (
                  <Card
                    key={task.key}
                    className={cn('h-[5.5rem] cursor-pointer p-2', compact && 'h-auto py-1', !reduced && 'card-rise')}
                    style={!reduced ? { animationDelay: `${taskIndex * 30}ms` } : undefined}
                    draggable
                    onDragStart={(event) => event.dataTransfer.setData('text/plain', task.key)}
                  >
                    <button
                      type="button"
                      className="w-full text-left"
                      data-task={task.key}
                      onClick={() => setOpenKey(task.key)}
                      onKeyDown={(event) => {
                        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                        event.preventDefault();
                        const index = statuses.findIndex((item) => item.id === task.status);
                        const next = statuses[index + (event.key === 'ArrowRight' ? 1 : -1)];
                        if (!next) return;
                        restoreFocus.current = task.key;
                        update(tasks.map((item) => (item.key === task.key ? { ...item, status: next.id } : item)));
                      }}
                    >
                      <div className="text-xs text-slate-500">{task.key}</div>
                      <div className="truncate text-sm">{task.starred ? 'Starred · ' : ''}{task.title}</div>
                      {!compact ? (
                        <div className="mt-1 line-clamp-2 flex flex-wrap items-center gap-1">
                          {(task.labels ?? []).slice(0, 3).map((id) => <Badge key={id}>{labels.find((label) => label.id === id)?.label ?? id}</Badge>)}
                          {(task.labels ?? []).length > 3 ? <Badge>+{(task.labels ?? []).length - 3}</Badge> : null}
                          {task.dueIn !== undefined ? <Badge tone={task.dueIn < 0 ? 'danger' : 'warning'}>{task.dueIn < 0 ? `${Math.abs(task.dueIn)}d late` : task.dueIn === 0 ? 'Today' : `${task.dueIn}d`}</Badge> : null}
                          {task.assignee ? <span className="ml-auto text-xs text-slate-500">{people.find((person) => person.id === task.assignee)?.name ?? task.assignee}</span> : null}
                        </div>
                      ) : null}
                    </button>
                  </Card>
                ))}
              </div>
              {column.length > (shown[status.id] ?? 50) ? (
                <Button variant="ghost" size="sm" className="mt-2" onClick={() => setShown((current) => ({ ...current, [status.id]: (current[status.id] ?? 50) + 50 }))}>Show more</Button>
              ) : null}
              {draft?.status === status.id ? (
                <form
                  className="mt-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!draft.title.trim()) return;
                    update([...tasks, { key: `T-${tasks.length + 1}`, title: draft.title.trim(), status: status.id }]);
                    setDraft(null);
                  }}
                >
                  <input aria-label="New task" className="h-8 w-full rounded-md border px-2 text-sm" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} onKeyDown={(event) => { if (event.key === 'Escape') setDraft(null); }} />
                </form>
              ) : (
                <Button variant="ghost" size="sm" className="mt-2" onClick={() => setDraft({ status: status.id, title: '' })}>Add</Button>
              )}
            </div>
          );
        })}
      </div>
      <Dialog open={Boolean(open)} onClose={() => setOpenKey(null)} title={open?.title ?? 'Task'}>
        {open ? (
          <div className="space-y-3">
            <fieldset>
              <legend className="text-sm font-medium">Status</legend>
              <div
                role="radiogroup"
                aria-label="Status"
                className="mt-1 flex flex-wrap gap-1"
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                  event.preventDefault();
                  const index = statuses.findIndex((status) => status.id === open.status);
                  const next = event.key === 'ArrowRight' ? Math.min(statuses.length - 1, index + 1) : Math.max(0, index - 1);
                  update(tasks.map((task) => (task.key === open.key ? { ...task, status: statuses[next].id } : task)));
                }}
              >
                {statuses.map((status) => (
                  <button
                    key={status.id}
                    type="button"
                    role="radio"
                    aria-checked={open.status === status.id}
                    tabIndex={open.status === status.id ? 0 : -1}
                    className={cn('rounded-md border px-2 py-1 text-sm', open.status === status.id && 'bg-slate-900 text-white')}
                    onClick={() => update(tasks.map((task) => (task.key === open.key ? { ...task, status: status.id } : task)))}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-medium">Priority</legend>
              <div
                role="radiogroup"
                aria-label="Priority"
                className="mt-1 flex flex-wrap gap-1"
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                  event.preventDefault();
                  const current = open.priority ?? 0;
                  const next = event.key === 'ArrowRight' ? Math.min(4, current + 1) : Math.max(0, current - 1);
                  update(tasks.map((task) => (task.key === open.key ? { ...task, priority: next } : task)));
                }}
              >
                {[0, 1, 2, 3, 4].map((level) => (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={(open.priority ?? 0) === level}
                    tabIndex={(open.priority ?? 0) === level ? 0 : -1}
                    className={cn('rounded-md border px-2 py-1 text-sm', (open.priority ?? 0) === level && 'bg-slate-900 text-white')}
                    onClick={() => update(tasks.map((task) => (task.key === open.key ? { ...task, priority: level } : task)))}
                  >
                    P{level}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="text-sm text-slate-500">Assignee: {people.find((person) => person.id === open.assignee)?.name ?? 'Unassigned'}</p>
            <Button variant="secondary" aria-pressed={Boolean(open.starred)} onClick={() => update(tasks.map((task) => (task.key === open.key ? { ...task, starred: !task.starred } : task)))}>
              {open.starred ? 'Unstar' : 'Star'}
            </Button>
            <Button variant="destructive" onClick={() => { update(tasks.filter((task) => task.key !== open.key)); setOpenKey(null); }}>Delete</Button>
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}
