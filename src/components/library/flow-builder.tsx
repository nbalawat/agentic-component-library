import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { asItems, itemId, itemTitle } from './product';

export type FlowStep = {
  id: string;
  kind?: 'trigger' | 'action' | 'agent' | 'branch' | 'wait';
  title: string;
  detail?: string;
  note?: string;
  icon?: string;
  paths?: { id: string; name: string; steps?: FlowStep[] }[];
};

export type FlowBuilderProps = {
  name?: string;
  steps?: unknown[];
  defaultSteps?: unknown[];
  onStepsChange?: (steps: FlowStep[]) => void;
  kind?: string;
  icon?: string;
  templates?: unknown[];
  triggers?: unknown[];
  status?: Record<string, 'idle' | 'running' | 'done' | 'failed' | 'skipped'>;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string | null) => void;
  onRun?: () => void;
  onStop?: () => void;
  height?: number;
  className?: string;
  children?: React.ReactNode;
};

const DEFAULT_TEMPLATES: FlowStep[] = [
  { id: 'research', kind: 'agent', title: 'Research the company', detail: 'Claude · web search' },
  { id: 'mail', kind: 'action', title: 'Send welcome email', detail: 'Gmail' },
  { id: 'wait', kind: 'wait', title: 'Wait', detail: '2 days' },
  { id: 'branch', kind: 'branch', title: 'Company size', detail: 'employees > 200', paths: [{ id: 'enterprise', name: 'Enterprise', steps: [] }, { id: 'self', name: 'Self-serve', steps: [] }] },
];

function parseSteps(raw: unknown[]): FlowStep[] {
  return asItems(raw).map((step, index) => ({
    id: itemId(step, index),
    kind: (step.kind as FlowStep['kind']) ?? (index === 0 ? 'trigger' : 'action'),
    title: itemTitle(step),
    detail: typeof step.detail === 'string' ? step.detail : typeof step.description === 'string' ? step.description : undefined,
    note: typeof step.note === 'string' ? step.note : undefined,
    icon: typeof step.icon === 'string' ? step.icon : undefined,
    paths: Array.isArray(step.paths)
      ? asItems(step.paths).map((path, pathIndex) => ({
          id: itemId(path, pathIndex),
          name: String(path.name ?? path.title ?? `Path ${pathIndex + 1}`),
          steps: parseSteps(asItems(path.steps)),
        }))
      : undefined,
  }));
}

function flatten(steps: FlowStep[]): FlowStep[] {
  return steps.flatMap((step) => [step, ...(step.paths ?? []).flatMap((path) => flatten(path.steps ?? []))]);
}

export function FlowBuilder({
  name = 'Untitled workflow',
  steps,
  defaultSteps,
  onStepsChange,
  templates,
  status,
  selected,
  defaultSelected = null,
  onSelect,
  onRun,
  onStop,
  height = 420,
  className,
}: FlowBuilderProps) {
  const initial = parseSteps(steps ?? defaultSteps ?? [
    { id: 'signup', kind: 'trigger', title: 'New signup', detail: 'Signup form', note: 'Someone signs up on the website' },
    { id: 'research', kind: 'agent', title: 'Research the company', detail: 'Claude · web search', note: 'Reads their site, finds size and industry' },
    { id: 'size', kind: 'branch', title: 'Company size', detail: 'employees > 200', note: 'Goes on as Enterprise or Self-serve', paths: [
      { id: 'enterprise', name: 'Enterprise', steps: [
        { id: 'sales', kind: 'action', title: 'Tell sales', detail: 'Slack · #new-accounts' },
        { id: 'deal', kind: 'action', title: 'Create deal', detail: 'CRM · Inbound pipeline' },
      ] },
      { id: 'self', name: 'Self-serve', steps: [
        { id: 'welcome', kind: 'action', title: 'Send welcome email', detail: 'Gmail · from Flo' },
        { id: 'wait', kind: 'wait', title: 'Wait', detail: '2 days' },
        { id: 'tips', kind: 'action', title: 'Send tips email', detail: 'Gmail · 3 quick wins' },
      ] },
    ] },
  ]);
  const [internal, setInternal] = useState(initial);
  const flow = steps ? parseSteps(steps) : internal;
  const [picked, setPicked] = useState<string | null>(defaultSelected);
  const current = selected === undefined ? picked : selected;
  const [menu, setMenu] = useState<{ after: string; path?: string } | null>(null);
  const [running, setRunning] = useState(false);
  const [localStatus, setLocalStatus] = useState<Record<string, 'idle' | 'running' | 'done' | 'failed' | 'skipped'>>({});
  const [announce, setAnnounce] = useState('');
  const history = useRef<FlowStep[][]>([]);
  const menuRef = useRef<HTMLDivElement>(null);
  const shownStatus = status ?? localStatus;
  const offered = parseSteps(templates ?? DEFAULT_TEMPLATES);
  const ordered = useMemo(() => flatten(flow), [flow]);

  const write = (next: FlowStep[]) => {
    history.current.push(flow);
    if (!steps) setInternal(next);
    onStepsChange?.(next);
  };

  const select = (id: string | null) => {
    if (selected === undefined) setPicked(id);
    onSelect?.(id);
  };

  const addAfter = (after: string, template: FlowStep, pathId?: string) => {
    const clone: FlowStep = { ...template, id: `${template.id}-${Date.now()}`, paths: template.kind === 'branch' ? template.paths ?? [{ id: 'a', name: 'Yes', steps: [] }, { id: 'b', name: 'No', steps: [] }] : undefined };
    const insert = (list: FlowStep[]): FlowStep[] => {
      const index = list.findIndex((step) => step.id === after);
      if (index >= 0) return [...list.slice(0, index + 1), clone, ...list.slice(index + 1)];
      return list.map((step) => ({
        ...step,
        paths: step.paths?.map((path) => (pathId && path.id !== pathId ? path : { ...path, steps: insert(path.steps ?? []) })),
      }));
    };
    write(after === 'start' ? [clone, ...flow] : insert(flow));
    setMenu(null);
    setAnnounce(`Added ${clone.title}`);
  };

  const remove = (id: string) => {
    const prune = (list: FlowStep[]): FlowStep[] => list.filter((step) => step.id !== id).map((step) => ({ ...step, paths: step.paths?.map((path) => ({ ...path, steps: prune(path.steps ?? []) })) }));
    const before = ordered[Math.max(0, ordered.findIndex((step) => step.id === id) - 1)];
    write(prune(flow));
    select(before && before.id !== id ? before.id : null);
    setAnnounce('Removed a step');
  };

  const run = () => {
    if (!onRun || flow.length < 2) return;
    setRunning(true);
    const ids = flatten(flow).map((step) => step.id);
    setLocalStatus(Object.fromEntries(ids.map((id) => [id, 'idle'])));
    ids.forEach((id, index) => {
      window.setTimeout(() => {
        setLocalStatus((currentStatus) => ({ ...currentStatus, [id]: 'running' }));
        window.setTimeout(() => {
          setLocalStatus((currentStatus) => ({ ...currentStatus, [id]: id.includes('sales') || id.includes('deal') ? 'skipped' : 'done' }));
          if (index === ids.length - 1) {
            setRunning(false);
            setAnnounce('Test run finished');
          }
        }, 160);
      }, index * 180);
    });
    onRun();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        const previous = history.current.pop();
        if (!previous) return;
        event.preventDefault();
        if (!steps) setInternal(previous);
        onStepsChange?.(previous);
        setAnnounce('Undo');
      }
      if (event.key === 'Escape') {
        if (menu) setMenu(null);
        else select(null);
      }
      if ((event.key === 'Backspace' || event.key === 'Delete') && current && !(event.target instanceof HTMLInputElement)) {
        event.preventDefault();
        remove(current);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, flow, menu, onStepsChange, steps]);

  useEffect(() => {
    if (menu) menuRef.current?.querySelector('button')?.focus();
  }, [menu]);

  const statusLabel = (id: string) => {
    const value = shownStatus[id];
    if (value === 'running') return 'Running';
    if (value === 'done') return 'Passed';
    if (value === 'failed') return 'Failed';
    if (value === 'skipped') return 'Skipped';
    return 'Idle';
  };

  const renderStep = (step: FlowStep, index: number, pathName?: string) => {
    const state = shownStatus[step.id];
    return (
      <div key={step.id} className="flex flex-col items-center">
        {index === 0 ? (
          <button type="button" className="mb-2 h-7 w-7 rounded-full border text-sm" aria-label={pathName ? `Add a step at the start of ${pathName}` : 'Add a step at the start'} onClick={() => setMenu({ after: 'start', path: pathName })}>+</button>
        ) : null}
        <button
          type="button"
          aria-pressed={current === step.id}
          className={cn(
            'w-44 rounded-xl border bg-white px-3 py-2 text-left text-sm motion-reduce:transition-none dark:bg-slate-900',
            current === step.id && 'ring-2 ring-accent',
            state === 'running' && 'border-blue-400 bg-blue-50',
            state === 'done' && 'border-emerald-300',
            state === 'skipped' && 'opacity-60',
          )}
          onClick={() => select(step.id)}
        >
          <span className="block truncate font-medium" title={step.title}>{step.title}</span>
          <span className="mt-0.5 block truncate text-xs text-slate-500">{step.detail ?? step.kind}</span>
          <span className={cn('mt-1 inline-block text-xs', state === 'skipped' && 'line-through')}>{statusLabel(step.id)}</span>
          {step.kind === 'agent' ? <span className="ml-2 text-xs text-blue-700">Agent</span> : null}
        </button>
        {step.kind === 'branch' && step.paths?.length ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {step.paths.map((path) => (
              <div key={path.id} className="flex flex-col items-center">
                <p className="mb-2 text-xs font-semibold">{path.name}</p>
                {(path.steps ?? []).map((child, childIndex) => renderStep(child, childIndex, path.name))}
                <button type="button" className="mt-2 h-7 w-7 rounded-full border text-sm" aria-label={`Add a step at the start of ${path.name}`} onClick={() => setMenu({ after: step.id, path: path.id })}>+</button>
              </div>
            ))}
          </div>
        ) : (
          <button type="button" className="my-2 h-7 w-7 rounded-full border text-sm" aria-label={`Add a step after ${step.title}`} onClick={() => setMenu({ after: step.id })}>+</button>
        )}
      </div>
    );
  };

  return (
    <section className={cn('text-slate-900 dark:text-slate-100', className)} aria-label={name}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{name}</h2>
          <p className="text-xs text-slate-500">{ordered.length} steps</p>
        </div>
        <div className="flex gap-2">
          {running ? <Button size="sm" variant="secondary" onClick={() => { setRunning(false); onStop?.(); }}>Stop</Button> : null}
          <Button size="sm" disabled={!onRun || flow.length < 2 || running} onClick={run}>Run test</Button>
        </div>
      </div>
      <div className="overflow-auto rounded-xl" style={{ height }}>
        {flow.length ? (
          <div className="flex min-w-max flex-col items-center py-4">
            {flow.map((step, index) => renderStep(step, index))}
          </div>
        ) : (
          <div className="grid h-full place-items-center text-sm text-slate-500">
            <div>
              <p>Add a trigger to start the flow</p>
              <button type="button" className="mt-2 rounded-md border px-2 py-1" aria-label="Add a trigger" onClick={() => setMenu({ after: 'start' })}>+</button>
            </div>
          </div>
        )}
      </div>
      {menu ? (
        <div ref={menuRef} role="menu" aria-label="Add a step" className="mt-2 w-56 rounded-xl border bg-white p-1 shadow-md dark:bg-slate-900">
          {offered.map((item) => (
            <button key={item.id} type="button" role="menuitem" className="block w-full rounded-md px-2 py-1 text-left text-sm hover:bg-slate-50" onClick={() => addAfter(menu.after, item, menu.path)}>
              {item.title}
            </button>
          ))}
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">{announce}</p>
    </section>
  );
}

export default FlowBuilder;
