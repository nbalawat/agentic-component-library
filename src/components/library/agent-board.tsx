import React, { useMemo, useState } from 'react';
import { Avatar } from '../../ui/avatar';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { asItems, itemId, itemTitle } from './product';

export type BoardAgent = { id: string; name: string; status?: string; task?: string; updates?: number };
export type BoardProject = { id: string; name: string; source?: string; needs?: { agent?: string; text: string } | string };
export type BoardOutput = { id: string; name: string };
export type BoardUpdate = { id: string; agent: string; project: string; text: string; output?: string; ref?: string };

export type AgentBoardProps = {
  agents?: unknown[];
  projects?: unknown[];
  outputs?: unknown[];
  leads?: unknown[];
  destinations?: unknown[];
  updates?: unknown[];
  onReview?: (project: BoardProject) => void;
  onOpen?: (card: { kind: 'agent' | 'project' | 'output'; id: string; name?: string }) => void;
  highlight?: string | null;
  onHighlight?: (id: string | null) => void;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

function needsText(project: BoardProject) {
  if (!project.needs) return '';
  return typeof project.needs === 'string' ? project.needs : project.needs.text;
}

export function AgentBoard({
  agents,
  projects,
  outputs,
  leads,
  destinations,
  updates,
  onReview,
  onOpen,
  highlight,
  onHighlight,
  title = 'Agent board',
  className,
}: AgentBoardProps) {
  const people = asItems(agents).map((item, index) => ({ id: itemId(item, index), name: itemTitle(item), status: String(item.status ?? 'running'), task: String(item.task ?? ''), updates: Number(item.updates) || 0 }));
  const work = asItems(projects).map((item, index) => ({ id: itemId(item, index), name: itemTitle(item), source: typeof item.source === 'string' ? item.source : undefined, needs: item.needs as BoardProject['needs'] }));
  const made = asItems(outputs).map((item, index) => ({ id: itemId(item, index), name: itemTitle(item) }));
  const bosses = asItems(leads);
  const ends = asItems(destinations);
  const events = asItems(updates).map((item, index) => ({
    id: itemId(item, index),
    agent: String(item.agent ?? ''),
    project: String(item.project ?? ''),
    text: String(item.text ?? itemTitle(item)),
    output: typeof item.output === 'string' ? item.output : undefined,
  }));
  const [internal, setInternal] = useState<string | null>(null);
  const lit = highlight === undefined ? internal : highlight;
  const related = useMemo(() => {
    if (!lit) return new Set<string>();
    const ids = new Set<string>([lit]);
    events.forEach((event) => {
      if (event.agent === lit || event.project === lit || event.output === lit) {
        ids.add(event.agent);
        ids.add(event.project);
        if (event.output) ids.add(event.output);
      }
    });
    return ids;
  }, [events, lit]);

  const setLit = (id: string | null) => {
    if (highlight === undefined) setInternal(id);
    onHighlight?.(id);
  };

  const countFor = (id: string) => events.filter((event) => event.agent === id || event.project === id || event.output === id).length;
  const lastFor = (id: string) => [...events].reverse().find((event) => event.agent === id || event.project === id || event.output === id)?.text;

  const card = (kind: 'agent' | 'project' | 'output', item: { id: string; name: string; status?: string; task?: string; source?: string; needs?: BoardProject['needs'] }) => {
    const waiting = kind === 'project' ? needsText(item as BoardProject) : '';
    const dim = lit && !related.has(item.id);
    const updatesCount = ('updates' in item ? Number(item.updates) : 0) || countFor(item.id);
    const label = kind === 'agent'
      ? `${item.name}: ${item.status === 'running' ? 'working' : item.status ?? 'idle'}, ${updatesCount} updates`
      : kind === 'project' && waiting
        ? `${item.name}, needs you: ${waiting}`
        : `${item.name}: ${updatesCount}`;
    const body = (
      <>
        <span className="flex items-center gap-2">
          <Avatar name={item.name} size={28} />
          <span className="min-w-0">
            <span className="block truncate font-medium" title={item.name}>{item.name}</span>
            <span className="block truncate text-xs text-slate-500" title={waiting || item.task || lastFor(item.id) || item.source || ''}>
              {waiting || item.task || lastFor(item.id) || item.source || 'Open for details'}
            </span>
          </span>
        </span>
        {waiting ? <span className="mt-2 block text-xs font-medium text-red-700">Needs you</span> : null}
        <span className="mt-1 block text-xs text-slate-500">{updatesCount} updates</span>
      </>
    );
    return (
      <li key={item.id}>
        {onOpen ? (
          <button
            type="button"
            aria-label={label}
            className={cn('w-full rounded-xl border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', dim && 'opacity-40', lit === item.id && 'border-blue-300 bg-blue-50', waiting && 'border-red-300 bg-red-50')}
            onMouseEnter={() => setLit(item.id)}
            onMouseLeave={() => setLit(null)}
            onFocus={() => setLit(item.id)}
            onBlur={() => setLit(null)}
            onClick={() => onOpen({ kind, id: item.id, name: item.name })}
          >
            {body}
          </button>
        ) : (
          <div
            tabIndex={0}
            aria-label={label}
            className={cn('rounded-xl border p-3', dim && 'opacity-40', waiting && 'border-red-300 bg-red-50')}
            onMouseEnter={() => setLit(item.id)}
            onMouseLeave={() => setLit(null)}
            onFocus={() => setLit(item.id)}
            onBlur={() => setLit(null)}
          >
            {body}
          </div>
        )}
        {waiting ? (
          <Button className="mt-2" size="sm" onClick={() => onReview?.(item as BoardProject)}>Review</Button>
        ) : null}
      </li>
    );
  };

  return (
    <section aria-label={title} className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <h2 className="sr-only">{title}</h2>
      {bosses.length ? (
        <div className="mb-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Leads</p>
          <ul aria-label="Leads" className="grid gap-2 sm:grid-cols-2">{bosses.map((item, index) => <li key={itemId(item, index)} className="rounded-xl border p-3 text-sm">{itemTitle(item)}</li>)}</ul>
        </div>
      ) : null}
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Agents</p>
          {people.length ? <ul aria-label="Agents" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{people.map((item) => card('agent', item))}</ul> : <p className="text-sm text-slate-500">No agents yet</p>}
        </div>
        <svg className="hidden h-6 w-full text-slate-300 sm:block" aria-hidden>
          {people.map((agent, index) => (
            <line key={agent.id} x1={`${((index + 0.5) / Math.max(people.length, 1)) * 100}%`} y1="0" x2={`${((index + 0.5) / Math.max(work.length, 1)) * 100}%`} y2="24" stroke="currentColor" />
          ))}
        </svg>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Projects</p>
          {work.length ? <ul aria-label="Projects" className="grid gap-2 sm:grid-cols-1 lg:grid-cols-3">{work.map((item) => card('project', item))}</ul> : <p className="text-sm text-slate-500">No projects yet</p>}
        </div>
        {made.length ? (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Outputs</p>
            <ul aria-label="Outputs" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{made.map((item) => card('output', item))}</ul>
          </div>
        ) : null}
        {ends.length ? (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Destinations</p>
            <ul aria-label="Destinations" className="grid gap-2 sm:grid-cols-2">{ends.map((item, index) => <li key={itemId(item, index)} className="rounded-xl border p-3 text-sm">{itemTitle(item)}</li>)}</ul>
          </div>
        ) : null}
      </div>
      <div className="sr-only" aria-live="polite">{events.length ? `${events[events.length - 1]?.agent}: ${events[events.length - 1]?.text}` : ''}</div>
    </section>
  );
}

export default AgentBoard;
