import { ReactNode, useEffect, useId, useState } from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { Button } from '../../ui/button';
import { elapsedMs, useNow } from '../../lib/clock';
import { formatDuration } from '../../lib/format';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

function pretty(value: unknown) {
  if (value === undefined) return '';
  if (typeof value === 'string') {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }
  return JSON.stringify(value, null, 2);
}

export function ToolCallCard({
  name,
  status = 'running',
  summary,
  icon,
  args,
  result,
  error,
  startedAt,
  duration,
  defaultOpen = false,
  open,
  onOpenChange,
  openOnError = true,
  onRetry,
  maxCodeHeight = 220,
  className,
}: {
  name: string;
  status?: 'running' | 'success' | 'error';
  summary?: ReactNode;
  icon?: ReactNode;
  args?: unknown;
  result?: unknown;
  error?: string;
  startedAt?: number;
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnError?: boolean;
  onRetry?: () => void;
  maxCodeHeight?: number;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const bodyId = useId();
  const [internal, setInternal] = useState(defaultOpen || (openOnError && status === 'error'));
  const [touched, setTouched] = useState(false);
  const expanded = open ?? internal;
  const now = useNow(undefined, status === 'running');
  const elapsed = duration ?? elapsedMs(startedAt, status === 'running' ? undefined : Date.now(), now);
  const [copied, setCopied] = useState<'args' | 'result' | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (open !== undefined || touched || !openOnError) return;
    setInternal(status === 'error');
  }, [open, openOnError, status, touched]);

  const toggle = () => {
    const next = !expanded;
    setTouched(true);
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };

  const copy = async (kind: 'args' | 'result', value: unknown) => {
    const text = pretty(value);
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      /* clipboard may be unavailable in tests */
    }
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 1400);
  };

  const statusText = status === 'error' ? `failed${error ? `: ${error}` : ''}` : status === 'success' ? 'finished' : 'running';

  const codeBlock = (label: string, value: unknown, kind: 'args' | 'result') => {
    const text = pretty(value);
    const capped = !showAll && text.length > 280;
    return (
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="text-xs font-medium">{label}</p>
          <Button size="sm" variant="secondary" aria-label={copied === kind ? 'Copied' : `Copy ${kind === 'args' ? 'arguments' : 'result'}`} onClick={() => copy(kind, value)}>
            {copied === kind ? 'Copied' : 'Copy'}
          </Button>
        </div>
        <pre
          className="overflow-auto whitespace-pre-wrap break-words rounded bg-slate-50 p-2 dark:bg-slate-800"
          style={{ maxHeight: capped ? maxCodeHeight : undefined }}
        >
          {text}
        </pre>
        {capped ? <Button size="sm" variant="ghost" onClick={() => setShowAll(true)}>Show all</Button> : null}
      </div>
    );
  };

  return (
    <section className={cn('rounded-xl border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900', className)}>
      <button
        type="button"
        className="flex w-full items-center gap-2 p-3 text-left text-sm"
        aria-expanded={expanded}
        aria-controls={bodyId}
        onClick={toggle}
      >
        <span aria-hidden>{icon ?? '⌘'}</span>
        <code className="shrink-0">{name}</code>
        <span className="min-w-0 truncate text-slate-500">{summary}</span>
        <Badge className="shrink-0" tone={statusTone(status === 'success' ? 'done' : status === 'error' ? 'failed' : 'running')}>
          {status === 'error' ? 'Failed' : status === 'success' ? 'Finished' : 'Running'}
        </Badge>
        {elapsed !== undefined ? <span className="ml-auto shrink-0 text-xs text-slate-500">{formatDuration(elapsed)}</span> : null}
      </button>
      <div
        id={bodyId}
        hidden={!expanded}
        {...(!expanded ? { inert: '' } : {})}
        className={cn('space-y-2 border-t p-3 text-xs', !reduced && expanded && 'animate-in')}
      >
        {args !== undefined ? codeBlock('Arguments', args, 'args') : null}
        {status === 'running' && result === undefined ? <p>Waiting for result…</p> : null}
        {result !== undefined ? codeBlock('Result', result, 'result') : null}
        {error ? <p className="text-red-700"><span aria-hidden>!</span> {error}</p> : null}
        {status === 'error' && onRetry ? <Button size="sm" onClick={onRetry}>Retry</Button> : null}
      </div>
      <div className="sr-only" aria-live="polite">{name} {statusText}</div>
    </section>
  );
}

export function ToolCallGroup({
  children,
  label,
  runningLabel = 'Using tools…',
  duration,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
}: {
  children: ReactNode;
  label?: string;
  runningLabel?: string;
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  const cards = Array.isArray(children) ? children : [children];
  const [internal, setInternal] = useState(defaultOpen);
  const expanded = open ?? internal;
  const running = cards.some((child) => child && typeof child === 'object' && 'props' in child && (child as { props?: { status?: string } }).props?.status === 'running');
  const count = cards.filter(Boolean).length;
  const heading = running ? runningLabel : (label ?? `Used ${count} tools`);
  return (
    <section className={cn('rounded-2xl border p-3', className)}>
      <button
        type="button"
        className="flex w-full items-center justify-between text-left text-sm font-medium"
        aria-expanded={expanded}
        onClick={() => {
          const next = !expanded;
          if (open === undefined) setInternal(next);
          onOpenChange?.(next);
        }}
      >
        <span>{heading}{duration ? ` · ${formatDuration(duration)}` : ''}</span>
      </button>
      {expanded ? <div className="mt-2 space-y-2">{children}</div> : null}
      <div className="sr-only" aria-live="polite">{heading}</div>
    </section>
  );
}
