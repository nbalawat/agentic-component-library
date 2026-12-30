import { useId, useState } from 'react';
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
  const bodyId = useId();
  const [copied, setCopied] = useState<'args' | 'result' | null>(null);
  const toggle = () => {
    const next = !expanded;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  const copy = async (kind: 'args' | 'result', value: unknown) => {
    const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      /* clipboard can be missing in tests */
    }
    setCopied(kind);
  };
  const statusText = status === 'error' ? `failed${error ? `: ${error}` : ''}` : status === 'success' ? 'finished' : 'running';
  return (
    <section className={cn('rounded-xl border', className)}>
      <button type="button" className="flex w-full items-center gap-2 p-3 text-left text-sm" aria-expanded={expanded} aria-controls={bodyId} onClick={toggle}>
        <code>{name}</code>
        <span className="truncate text-slate-500">{summary}</span>
        <Badge tone={statusTone(status === 'success' ? 'done' : status === 'error' ? 'failed' : 'running')}>{status === 'error' ? 'Failed' : status}</Badge>
        {elapsed !== undefined ? <span className="ml-auto text-xs text-slate-500">{formatDuration(elapsed)}</span> : null}
      </button>
      <p className="sr-only" aria-live="polite">{name} {statusText}</p>
      <div id={bodyId} hidden={!expanded} {...(!expanded ? { inert: '' } : {})} className={cn('grid transition-[grid-template-rows] duration-200', expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="space-y-2 overflow-hidden border-t p-3 text-xs">
          {args !== undefined ? (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span>Arguments</span>
                <button type="button" className="rounded border px-1.5 py-0.5" onClick={() => copy('args', args)}>{copied === 'args' ? 'Copied' : 'Copy arguments'}</button>
              </div>
              <pre className="overflow-auto rounded bg-slate-50 p-2">{typeof args === 'string' ? args : JSON.stringify(args, null, 2)}</pre>
            </div>
          ) : null}
          {status === 'running' && result === undefined ? <p>Waiting for result…</p> : null}
          {result !== undefined ? (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span>Result</span>
                <button type="button" className="rounded border px-1.5 py-0.5" onClick={() => copy('result', result)}>{copied === 'result' ? 'Copied' : 'Copy result'}</button>
              </div>
              <pre className="overflow-auto rounded bg-slate-50 p-2">{typeof result === 'string' ? result : JSON.stringify(result, null, 2)}</pre>
            </div>
          ) : null}
          {error ? <p className="text-red-600">{error}</p> : null}
          {status === 'error' && onRetry ? <Button size="sm" onClick={onRetry}>Retry</Button> : null}
        </div>
      </div>
    </section>
  );
}
