import { useState } from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { Button } from '../../ui/button';
import { elapsedMs, useNow } from '../../lib/clock';
import { formatDuration } from '../../lib/format';
import { cn } from '../../lib/cn';

export function ToolCallCard({
  name,
  status = 'running',
  summary,
  args,
  result,
  error,
  startedAt,
  duration,
  defaultOpen = false,
  open,
  onOpenChange,
  onRetry,
  className,
}: {
  name: string;
  status?: 'running' | 'success' | 'error';
  summary?: string;
  args?: unknown;
  result?: unknown;
  error?: string;
  startedAt?: number;
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onRetry?: () => void;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultOpen || status === 'error');
  const expanded = open ?? internal;
  const now = useNow(undefined, status === 'running');
  const elapsed = duration ?? elapsedMs(startedAt, status === 'running' ? undefined : Date.now(), now);
  const toggle = () => {
    const next = !expanded;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  return (
    <section className={cn('rounded-xl border', className)}>
      <button type="button" className="flex w-full items-center gap-2 p-3 text-left text-sm" aria-expanded={expanded} onClick={toggle}>
        <code>{name}</code>
        <span className="truncate text-slate-500">{summary}</span>
        <Badge tone={statusTone(status === 'success' ? 'done' : status === 'error' ? 'failed' : 'running')}>{status}</Badge>
        {elapsed !== undefined ? <span className="ml-auto text-xs text-slate-500">{formatDuration(elapsed)}</span> : null}
      </button>
      {expanded ? (
        <div className="space-y-2 border-t p-3 text-xs">
          {args !== undefined ? <pre className="overflow-auto rounded bg-slate-50 p-2">{typeof args === 'string' ? args : JSON.stringify(args, null, 2)}</pre> : null}
          {status === 'running' && result === undefined ? <p>Waiting for result…</p> : null}
          {result !== undefined ? <pre className="overflow-auto rounded bg-slate-50 p-2">{typeof result === 'string' ? result : JSON.stringify(result, null, 2)}</pre> : null}
          {error ? <p className="text-red-600">{error}</p> : null}
          {status === 'error' && onRetry ? <Button size="sm" onClick={onRetry}>Retry</Button> : null}
        </div>
      ) : null}
    </section>
  );
}
