import { ReactNode } from 'react';
import { Avatar } from '../components/library/avatar';
import { Badge } from '../components/library/badge';
import { Card } from '../components/library/card';
import { cn } from '../lib/cn';
import { formatCost, formatDuration, statusLabel } from '../lib/format';
import { PixelMark } from './shared';

export function asRecords(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => (item && typeof item === 'object' ? (item as Record<string, unknown>) : { name: String(item), id: String(index) }));
}

export function num(value: unknown, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function text(value: unknown, fallback = '') {
  return typeof value === 'string' && value ? value : fallback;
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={cn('p-4 dark:text-slate-100', className)}>
      {title ? (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">{title}</h3>
          {action}
        </div>
      ) : null}
      {children}
    </Card>
  );
}

export function StatTile({
  label,
  value,
  change,
  changeLabel,
  selected,
}: {
  label: string;
  value: string;
  change?: number;
  changeLabel?: string;
  selected?: boolean;
}) {
  const up = (change ?? 0) >= 0;
  return (
    <Card className={cn('p-4', selected && 'ring-2 ring-accent')}>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      {change !== undefined ? (
        <p className={cn('mt-1 text-xs', up ? 'text-emerald-700' : 'text-rose-700')}>
          {up ? '+' : ''}
          {(change * 100).toFixed(0)}%{changeLabel ? ` ${changeLabel}` : ''}
        </p>
      ) : null}
    </Card>
  );
}

export function Bars({ values, className, tone = 'bg-sky-500' }: { values: number[]; className?: string; tone?: string }) {
  const series = values.length >= 4 ? values : Array.from({ length: 8 }, (_, index) => {
    const base = values[0] ?? 1;
    return Math.max(1, Math.round(base * (0.55 + ((index * 3) % 5) * 0.1)));
  });
  const max = Math.max(1, ...series);
  return (
    <div className={cn('flex h-24 items-end gap-1', className)} role="img" aria-label={values.map((value) => String(value)).join(', ')}>
      {series.map((value, index) => (
        <span key={index} className={cn('w-full max-w-6 flex-1 rounded-t', tone)} style={{ height: `${Math.max(12, (value / max) * 100)}%` }} />
      ))}
    </div>
  );
}

export function TrendPlot({
  label,
  labels,
  series,
  variant = 'area',
}: {
  label: string;
  labels?: unknown[];
  series: { name: string; values: number[] }[];
  variant?: 'area' | 'bars';
}) {
  const width = 320;
  const height = 120;
  const all = series.flatMap((item) => item.values);
  const max = Math.max(1, ...all);
  const count = Math.max(1, ...series.map((item) => item.values.length));
  const colors = ['#2563eb', '#94a3b8', '#0f766e'];

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-medium">{label}</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-32 w-full" role="img" aria-label={label}>
        {series.map((item, seriesIndex) => {
          if (variant === 'bars') {
            const barW = width / count - 4;
            return item.values.map((value, index) => (
              <rect
                key={`${item.name}-${index}`}
                x={index * (width / count) + seriesIndex * 3}
                y={height - (value / max) * (height - 8)}
                width={Math.max(4, barW / series.length)}
                height={(value / max) * (height - 8)}
                fill={colors[seriesIndex % colors.length]}
                rx="2"
              />
            ));
          }
          const points = item.values.map((value, index) => {
            const x = count === 1 ? width / 2 : (index / (count - 1)) * width;
            const y = height - (value / max) * (height - 8);
            return `${x},${y}`;
          });
          return (
            <g key={item.name}>
              {seriesIndex === 0 ? <polygon points={`0,${height} ${points.join(' ')} ${width},${height}`} fill={colors[0]} opacity="0.12" /> : null}
              <polyline points={points.join(' ')} fill="none" stroke={colors[seriesIndex % colors.length]} strokeWidth="2.5" />
            </g>
          );
        })}
      </svg>
      {labels?.length ? (
        <div className="flex justify-between gap-1 overflow-hidden text-[10px] text-slate-500">
          {labels.filter((_, index) => labels.length <= 8 || index === 0 || index === labels.length - 1 || index % Math.ceil(labels.length / 6) === 0).map((item, index) => <span key={index}>{String(item)}</span>)}
        </div>
      ) : null}
    </figure>
  );
}

export function Breakdown({ title, items }: { title: string; items: { name: string; value: number }[] }) {
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  return (
    <Panel title={title}>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.name}>
            <div className="flex justify-between text-sm">
              <span>{item.name}</span>
              <span className="text-slate-500">{Math.round((item.value / total) * 100)}%</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <span className="block h-full rounded-full bg-sky-500" style={{ width: `${(item.value / total) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function shortCount(value: number) {
  if (value < 100_000) return value.toLocaleString();
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
}

export function UsageBar({ label, used, limit, detail }: { label: string; used: number; limit: number; detail?: string }) {
  const ratio = limit ? Math.min(1, used / limit) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-slate-500" title={`${used.toLocaleString()} / ${limit.toLocaleString()}`}>{shortCount(used)} / {shortCount(limit)}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used}>
        <span className={cn('block h-full rounded-full', ratio > 0.9 ? 'bg-rose-500' : 'bg-sky-500')} style={{ width: `${ratio * 100}%` }} />
      </div>
      {detail ? <p className="mt-1 text-xs text-slate-500">{detail}</p> : null}
    </div>
  );
}

export function RecapPanel({
  events,
  since,
}: {
  events: { id: string; at: number; kind: 'done' | 'needs' | 'failed'; title: string }[];
  since: number;
}) {
  const done = events.filter((event) => event.kind === 'done').length;
  const needs = events.filter((event) => event.kind === 'needs').length;
  const failed = events.filter((event) => event.kind === 'failed').length;
  const start = since;
  const end = Math.max(since + 1, ...events.map((event) => event.at), Date.now());
  return (
    <section aria-label="Since you looked" className="rounded-xl border bg-white p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-medium">Since you looked</h3>
        <p className="text-sm text-slate-500">Since {new Date(since).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>
      </div>
      <p className="mt-1 text-sm">{done} done · {needs} need you · {failed} failed</p>
      <div className="relative mt-3 h-12" role="img" aria-label={`${events.length} events since you looked`}>
        <span className="absolute inset-x-0 bottom-0 h-px bg-slate-200" />
        {events.map((event) => {
          const left = ((event.at - start) / (end - start)) * 100;
          return (
            <span
              key={event.id}
              title={event.title}
              className={cn('absolute bottom-0 w-2 rounded-t', event.kind === 'failed' ? 'bg-rose-400' : event.kind === 'needs' ? 'bg-amber-400' : 'bg-emerald-400')}
              style={{ left: `${Math.min(98, Math.max(0, left))}%`, height: event.kind === 'failed' ? '70%' : event.kind === 'needs' ? '55%' : '40%' }}
            />
          );
        })}
      </div>
      <ul className="mt-3 space-y-1 text-sm">
        {events.map((event) => (
          <li key={event.id} className="flex justify-between gap-2">
            <span>{event.title}</span>
            <span className="text-xs text-slate-500">{event.kind === 'needs' ? 'Needs you' : event.kind === 'failed' ? 'Failed' : 'Done'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function toneForStatus(status: string): 'info' | 'success' | 'warning' | 'danger' | 'neutral' {
  if (status === 'running') return 'info';
  if (status === 'done') return 'success';
  if (status === 'waiting') return 'warning';
  if (status === 'failed') return 'danger';
  return 'neutral';
}

export function FleetList({
  agents,
  now,
}: {
  agents: { id: string; name: string; model?: string; status: string; task: string; cost?: number; started?: number; ended?: number; children?: unknown[] }[];
  now: number;
}) {
  const running = agents.filter((agent) => agent.status === 'running').length;
  const needs = agents.filter((agent) => agent.status === 'waiting' || agent.status === 'failed').length;
  const cost = agents.reduce((sum, agent) => sum + (agent.cost ?? 0), 0);
  return (
    <Panel title="Agents" action={<span className="text-xs text-slate-500">{agents.length} agents · {running} running · {needs} need you · {formatCost(cost)}</span>}>
      <ul className="space-y-2">
        {agents.map((agent) => (
          <li key={agent.id} className="flex items-start justify-between gap-3 rounded-lg border p-3">
            <div className="flex min-w-0 items-start gap-2">
              <Avatar name={agent.name} size={28} />
              <div className="min-w-0">
                <p className="font-medium">{agent.name}{agent.model ? <span className="ml-2 text-xs font-normal text-slate-500">{agent.model}</span> : null}</p>
                <p className="truncate text-sm text-slate-500">{agent.task}</p>
                <p className="text-xs text-slate-500">{formatCost(agent.cost ?? 0)} · {formatDuration(Math.max(0, (agent.ended ?? now) - (agent.started ?? now)))}</p>
              </div>
            </div>
            <Badge tone={toneForStatus(agent.status)}>{statusLabel(agent.status)}</Badge>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function MessageStream({
  agents,
  messages,
  focus,
  live,
  maxHeight = 360,
}: {
  agents: { id: string; name: string }[];
  messages: { id: string; from: string; to?: string; text: string }[];
  focus?: string | null;
  live?: boolean;
  maxHeight?: number;
}) {
  const nameOf = (id: string) => agents.find((agent) => agent.id === id)?.name ?? (id === 'you' ? 'You' : id);
  const visible = messages.filter((message) => !focus || message.from === focus || message.to === focus);
  return (
    <div className="rounded-xl border bg-white">
      <div className="flex items-center justify-between border-b px-3 py-2 text-sm">
        <span className="font-medium">Conversation</span>
        {live ? <Badge tone="info" live>Live</Badge> : null}
      </div>
      <ol aria-label="Conversation" className="space-y-2 overflow-auto p-3" style={{ maxHeight }}>
        {visible.map((message) => {
          const mine = message.from === 'you';
          return (
            <li key={message.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
              <div className={cn('max-w-[85%] rounded-2xl px-3 py-2 text-sm', mine ? 'bg-slate-900 text-white' : 'bg-slate-100')}>
                <p className={cn('text-[11px]', mine ? 'text-slate-300' : 'text-slate-500')}>
                  {nameOf(message.from)}{message.to ? ` to ${nameOf(message.to)}` : ''}
                </p>
                <p>{message.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function ContextMeter({ parts, limit, model }: { parts: unknown[]; limit: number; model?: string }) {
  const rows = asRecords(parts).map((part) => ({ name: text(part.name, 'Part'), tokens: num(part.tokens) }));
  const used = rows.reduce((sum, row) => sum + row.tokens, 0);
  const cells = 48;
  const filled = Math.round((used / Math.max(1, limit)) * cells);
  return (
    <Panel title="Shared context" action={model ? <span className="text-xs text-slate-500">{model}</span> : null}>
      <p className="text-sm">{used.toLocaleString()} / {limit.toLocaleString()} tokens</p>
      <div className="mt-2 grid grid-cols-12 gap-1" aria-hidden>
        {Array.from({ length: cells }, (_, index) => (
          <span key={index} className={cn('h-2 rounded-sm', index < filled ? 'bg-sky-500' : 'bg-slate-100')} />
        ))}
      </div>
      <ul className="mt-3 space-y-1 text-sm">
        {rows.map((row) => (
          <li key={row.name} className="flex justify-between">
            <span>{row.name}</span>
            <span className="text-slate-500">{row.tokens.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function ComputerStage({
  agent,
  model,
  url,
  steps,
  current = 0,
  status,
  control,
}: {
  agent?: unknown;
  model?: unknown;
  url?: string;
  steps?: unknown[];
  current?: number;
  status?: string;
  control?: string;
}) {
  const list = asRecords(steps).map((step, index) => ({ title: text(step.title, `Step ${index + 1}`) }));
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b bg-slate-50 px-3 py-2 text-xs text-slate-500">
        <span className="flex gap-1" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-rose-300" />
          <span className="h-2 w-2 rounded-full bg-amber-300" />
          <span className="h-2 w-2 rounded-full bg-emerald-300" />
        </span>
        <span className="truncate">{url ?? 'about:blank'}</span>
        <span className="ml-auto">{control === 'you' ? 'You have the screen' : `${text(agent, 'Agent')} · ${text(model, 'model')}`}</span>
      </div>
      <div className="grid min-h-[220px] gap-3 p-4 md:grid-cols-[1fr_180px]">
        <div className="rounded-lg border bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">Page</p>
          <p className="mt-2 text-lg font-medium">{list[current]?.title ?? 'Waiting'}</p>
          <div className="mt-4 space-y-2">
            <div className="h-8 rounded-md bg-slate-100" />
            <div className="h-8 rounded-md bg-slate-100" />
            <div className="h-20 rounded-md bg-slate-50" />
          </div>
          {status === 'running' && control !== 'you' ? <PixelMark busy size={18} /> : null}
        </div>
        <ol aria-label="Steps" className="space-y-2 text-sm">
          {list.map((step, index) => (
            <li key={step.title} aria-current={index === current ? 'step' : undefined} className={cn('rounded-md border px-2 py-1', index === current && 'border-sky-400 bg-sky-50')}>
              {step.title}
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}

export function RunLog({
  runs,
  onOpen,
}: {
  runs: { id?: string; title?: string; name?: string; status?: string }[];
  onOpen?: (id: string) => void;
}) {
  return (
    <Panel title="Log">
      <ol className="space-y-2">
        {runs.map((run, index) => {
          const id = String(run.id ?? index);
          const name = String(run.title ?? run.name ?? id);
          return (
            <li key={id}>
              <button type="button" className="flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm" onClick={() => onOpen?.(id)}>
                <span className={cn('h-2 flex-1 rounded-full', run.status === 'running' ? 'bg-sky-400' : run.status === 'failed' ? 'bg-rose-400' : 'bg-emerald-400')} />
                <span className="w-32 truncate">{name}</span>
                <span className="text-xs text-slate-500">{run.status ?? 'queued'}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

export function TraceStrip({
  spans,
  now,
  startedAt,
}: {
  spans: { id: string; name: string; start: number; end?: number; status: string }[];
  now: number;
  startedAt: number;
}) {
  const end = Math.max(now, ...spans.map((span) => startedAt + (span.end ?? now - startedAt)));
  const span = Math.max(1, end - startedAt);
  return (
    <Panel title="Trace">
      <ul className="space-y-2">
        {spans.map((item) => {
          const left = ((startedAt + item.start - startedAt) / span) * 100;
          const width = (((item.end !== undefined ? startedAt + item.end : now) - (startedAt + item.start)) / span) * 100;
          return (
            <li key={item.id} className="grid grid-cols-[120px_1fr] items-center gap-2 text-xs">
              <span className="truncate">{item.name}</span>
              <span className="relative h-2 rounded-full bg-slate-100">
                <span
                  className={cn('absolute top-0 h-2 rounded-full', item.status === 'failed' || item.status === 'error' ? 'bg-rose-400' : item.status === 'running' ? 'bg-sky-400' : 'bg-slate-400')}
                  style={{ left: `${Math.max(0, left)}%`, width: `${Math.max(4, width)}%` }}
                />
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
