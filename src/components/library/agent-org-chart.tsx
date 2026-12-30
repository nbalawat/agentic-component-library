import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '../../ui/avatar';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { asItems, itemId, itemTitle } from './product';

export type OrgNode = {
  id: string;
  kind?: 'person' | 'agent';
  name: string;
  parent?: string;
  role?: string;
  model?: string;
  tools?: { name: string }[];
  status?: 'working' | 'waiting' | 'idle';
  task?: string;
};

export type OrgEscalation = { id: string; from: string; to?: string; label?: string };

export type AgentOrgChartProps = {
  nodes?: unknown[];
  escalations?: unknown[];
  onApprove?: (escalation: OrgEscalation) => void;
  onReply?: (escalation: OrgEscalation) => void;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

const DEFAULT_NODES: OrgNode[] = [
  { id: 'lena', kind: 'person', name: 'Lena Hoffmann', role: 'Operations lead' },
  { id: 'noah', kind: 'person', name: 'Noah Bennett', parent: 'lena', role: 'Support lead' },
  { id: 'mara', kind: 'person', name: 'Mara Lindqvist', parent: 'lena', role: 'Engineering lead' },
  { id: 'triage', kind: 'agent', name: 'Triage', parent: 'noah', model: 'Haiku 4.5', status: 'working', task: 'Sort the refund queue' },
  { id: 'refunds', kind: 'agent', name: 'Refunds', parent: 'noah', model: 'Sonnet 4.5', status: 'waiting', task: 'Refund €640 for order #48213' },
  { id: 'review', kind: 'agent', name: 'Code review', parent: 'mara', model: 'GPT-5', status: 'working' },
  { id: 'tests', kind: 'agent', name: 'Test runner', parent: 'mara', model: 'Gemini 2.5', status: 'working' },
  { id: 'docs', kind: 'agent', name: 'Docs writer', parent: 'mara', model: 'Sonnet 4.5', status: 'working' },
];

export function AgentOrgChart({ nodes, escalations, onApprove, onReply, title = 'Org chart', className }: AgentOrgChartProps) {
  const parsed: OrgNode[] = asItems(nodes ?? DEFAULT_NODES).map((node, index) => ({
    id: itemId(node, index),
    kind: node.kind === 'person' || node.role ? 'person' : 'agent',
    name: itemTitle(node),
    parent: typeof node.parent === 'string' ? node.parent : undefined,
    role: typeof node.role === 'string' ? node.role : undefined,
    model: typeof node.model === 'string' ? node.model : typeof node.mode === 'string' ? node.mode : undefined,
    tools: Array.isArray(node.tools) ? asItems(node.tools).map((tool) => ({ name: itemTitle(tool) })) : undefined,
    status: (node.status as OrgNode['status']) ?? (node.mode === 'ask' ? 'waiting' : 'working'),
    task: typeof node.task === 'string' ? node.task : undefined,
  }));
  const openEscalations: OrgEscalation[] = asItems(escalations).map((item, index) => ({
    id: itemId(item, index),
    from: String(item.from ?? ''),
    to: typeof item.to === 'string' ? item.to : undefined,
    label: typeof item.label === 'string' ? item.label : itemTitle(item),
  }));
  const waiting = parsed.filter((node) => node.status === 'waiting');
  const people = parsed.filter((node) => node.kind === 'person');
  const working = parsed.filter((node) => node.kind === 'agent' && node.status === 'working').length;
  const agents = parsed.filter((node) => node.kind === 'agent').length;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const approveRef = useRef<HTMLSpanElement>(null);
  const ordered = useMemo(() => {
    const roots = parsed.filter((node) => !node.parent || !parsed.some((item) => item.id === node.parent));
    const walk = (node: OrgNode): OrgNode[] => [node, ...parsed.filter((item) => item.parent === node.id).flatMap(walk)];
    return roots.flatMap(walk);
  }, [parsed]);
  const current = ordered[active] ?? ordered[0];
  const request = openEscalations.find((item) => item.from === current?.id) ?? (current?.status === 'waiting' ? { id: current.id, from: current.id, label: current.task ?? `${current.name} is waiting` } : null);

  useEffect(() => {
    if (open && request) approveRef.current?.querySelector('button')?.focus();
  }, [open, request]);

  const childrenOf = (id: string) => parsed.filter((node) => node.parent === id);

  const renderNode = (node: OrgNode, level: number, index: number, size: number) => {
    const kids = childrenOf(node.id);
    const focused = current?.id === node.id;
    return (
      <li key={node.id} role="treeitem" aria-level={level} aria-posinset={index + 1} aria-setsize={size} aria-expanded={kids.length ? true : undefined} className="flex flex-col items-center">
        <button
          type="button"
          className={cn('min-w-[9rem] rounded-xl border bg-white px-3 py-2 text-left text-sm dark:bg-slate-900', focused && 'ring-2 ring-accent', node.status === 'waiting' && 'border-amber-400')}
          onClick={() => {
            setActive(Math.max(0, ordered.findIndex((item) => item.id === node.id)));
            setOpen(open === node.id ? null : node.id);
          }}
        >
          <span className="flex items-center gap-2">
            <Avatar name={node.name} size={22} />
            <span className="truncate font-medium" title={node.name}>{node.name}</span>
          </span>
          <span className="mt-1 block truncate text-xs text-slate-500">{node.role ?? node.model ?? 'Agent'}</span>
          <span className="mt-0.5 block text-xs">{node.kind === 'person' ? `Owns ${kids.length} ${kids.length === 1 ? 'agent' : 'people or agents'}` : node.status === 'waiting' ? 'Waiting' : node.status === 'idle' ? 'Idle' : 'Working'}</span>
          {node.tools?.length ? <span className="mt-0.5 block text-[10px] text-slate-500">{node.tools.slice(0, 3).map((tool) => tool.name).join(', ')}{node.tools.length > 3 ? ` +${node.tools.length - 3}` : ''}</span> : null}
        </button>
        {kids.length ? (
          <ul role="group" className="mt-3 flex flex-wrap justify-center gap-3">
            {kids.map((child, childIndex) => renderNode(child, level + 1, childIndex, kids.length))}
          </ul>
        ) : null}
      </li>
    );
  };

  if (!parsed.length) {
    return (
      <section className={cn('rounded-2xl border bg-white p-4', className)}>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">No people or agents yet</p>
      </section>
    );
  }

  const roots = parsed.filter((node) => !node.parent || !parsed.some((item) => item.id === node.parent));

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="text-xs text-slate-500">{waiting.length} waiting · {people.length} people · {working}/{agents || parsed.length} working</p>
      </div>
      <div
        ref={chartRef}
        role="tree"
        aria-label={title}
        tabIndex={0}
        className="overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-accent"
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
            event.preventDefault();
            setActive((value) => Math.min(ordered.length - 1, value + 1));
          }
          if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
            event.preventDefault();
            setActive((value) => Math.max(0, value - 1));
          }
          if (event.key === 'Home') {
            event.preventDefault();
            setActive(0);
          }
          if (event.key === 'End') {
            event.preventDefault();
            setActive(ordered.length - 1);
          }
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen(current?.id ?? null);
          }
          if (event.key === 'Escape') {
            setOpen(null);
            chartRef.current?.focus();
          }
        }}
      >
        <ul role="group" className="flex flex-col items-center gap-4 md:flex-row md:items-start md:justify-center">
          {roots.map((node, index) => renderNode(node, 1, index, roots.length))}
        </ul>
      </div>
      {open && current ? (
        <div className="mt-3 rounded-xl border p-3 text-sm">
          <p className="font-medium">{current.name}</p>
          <p className="mt-1 text-xs text-slate-500">{current.role ?? current.model} · {current.task ?? 'No open task'}</p>
          {request ? (
            <div className="mt-2 rounded-lg bg-amber-50 p-2">
              <p>{request.label}</p>
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => onReply?.(request)}>Reply</Button>
                <span ref={approveRef as never}>
                  <Button size="sm" onClick={() => onApprove?.(request)}>Approve</Button>
                </span>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">{waiting[0] ? `${waiting[0].name} is waiting on ${parsed.find((node) => node.id === waiting[0].parent)?.name ?? 'you'}` : ''}</p>
    </section>
  );
}

export default AgentOrgChart;
