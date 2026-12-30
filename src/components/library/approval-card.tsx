import { ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

type Status = 'pending' | 'approved' | 'denied';

function formatClock(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${mins}:${String(rest).padStart(2, '0')}`;
}

export function ApprovalCard({
  title,
  description,
  risk,
  icon,
  details,
  preview,
  children,
  status,
  defaultStatus = 'pending',
  onApprove,
  onDeny,
  onEdit,
  expiresIn,
  onExpire,
  allowAlways = true,
  alwaysLabel = 'Always allow this action',
  approveLabel = 'Approve',
  denyLabel = 'Deny',
  editLabel = 'Edit',
  shortcuts = true,
  label,
  actions = 'card',
  className,
}: {
  title: string;
  description?: ReactNode;
  risk?: 'low' | 'medium' | 'high';
  icon?: ReactNode;
  details?: { label: string; value: ReactNode }[];
  preview?: ReactNode;
  children?: ReactNode;
  status?: Status;
  defaultStatus?: Status;
  onApprove?: (details: { always: boolean }) => void | Promise<unknown>;
  onDeny?: (details: { reason: 'user' | 'timeout' }) => void;
  onEdit?: () => void;
  expiresIn?: number;
  onExpire?: () => void;
  allowAlways?: boolean;
  alwaysLabel?: string;
  approveLabel?: string;
  denyLabel?: string;
  editLabel?: string;
  shortcuts?: boolean;
  label?: ReactNode;
  actions?: 'card' | 'tray';
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const descId = useId();
  const clockId = useId();
  const resolvedRef = useRef<HTMLParagraphElement>(null);
  const [internal, setInternal] = useState(defaultStatus);
  const current = status ?? internal;
  const [always, setAlways] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [left, setLeft] = useState(expiresIn ?? 0);
  const [announce, setAnnounce] = useState('');

  useEffect(() => {
    setLeft(expiresIn ?? 0);
  }, [expiresIn, status, defaultStatus]);

  useEffect(() => {
    if (current !== 'pending' || !expiresIn || paused || busy) return;
    if (left <= 0) {
      onExpire?.();
      if (status === undefined) setInternal('denied');
      onDeny?.({ reason: 'timeout' });
      setAnnounce(`Denied: ${title}`);
      return;
    }
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [busy, current, expiresIn, left, onDeny, onExpire, paused, status, title]);

  const decide = async (next: Status) => {
    if (busy || current !== 'pending') return;
    if (next === 'approved') {
      try {
        setBusy(true);
        await onApprove?.({ always });
        if (status === undefined) setInternal('approved');
        setAnnounce(`Approved: ${title}`);
      } catch {
        setBusy(false);
        return;
      }
      setBusy(false);
    } else {
      onDeny?.({ reason: 'user' });
      if (status === undefined) setInternal('denied');
      setAnnounce(`Denied: ${title}`);
    }
    window.setTimeout(() => resolvedRef.current?.focus(), 0);
  };

  const buttons = current === 'pending' ? (
    <div className="flex flex-wrap items-center gap-2 max-[399px]:w-full">
      {allowAlways ? (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={always} onChange={(event) => setAlways(event.target.checked)} />
          {alwaysLabel}
        </label>
      ) : null}
      {onEdit ? (
        <Button size="sm" variant="ghost" disabled={busy} aria-disabled={busy || undefined} onClick={onEdit}>{editLabel}</Button>
      ) : null}
      <Button
        size="sm"
        variant="secondary"
        disabled={busy}
        aria-disabled={busy || undefined}
        aria-keyshortcuts="Escape"
        onClick={() => decide('denied')}
      >
        {denyLabel}
        {shortcuts ? <kbd className="ml-1 hidden text-[10px] text-slate-500 min-[400px]:inline pointer-fine:inline" aria-hidden>Esc</kbd> : null}
      </Button>
      <Button
        size="sm"
        disabled={busy}
        aria-disabled={busy || undefined}
        aria-keyshortcuts="Control+Enter Meta+Enter"
        loading={busy}
        onClick={() => decide('approved')}
      >
        {approveLabel}
        {shortcuts ? <kbd className="ml-1 hidden text-[10px] min-[400px]:inline" aria-hidden>Ctrl ↵</kbd> : null}
      </Button>
      {expiresIn ? (
        <span className={cn('text-xs', left <= 10 ? 'text-amber-700' : 'text-slate-500')} aria-hidden>
          Expires in {formatClock(left)}
        </span>
      ) : null}
    </div>
  ) : null;

  return (
    <section
      role="group"
      aria-label={title}
      aria-describedby={[description ? descId : null, expiresIn ? clockId : null].filter(Boolean).join(' ') || undefined}
      aria-busy={busy || undefined}
      className={cn('rounded-xl border bg-white dark:border-slate-700 dark:bg-slate-900', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setPaused(false);
      }}
      onKeyDown={(event) => {
        if (current !== 'pending' || busy) return;
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
          event.preventDefault();
          void decide('approved');
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          void decide('denied');
        }
      }}
    >
      {label ? <p className="rounded-t-xl bg-slate-100 px-4 py-2 text-xs text-slate-600 dark:bg-slate-800">{label}</p> : null}
      {current === 'pending' ? (
        <div className={cn('p-4', !reduced && 'transition-opacity')}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-xs" aria-hidden>{icon ?? 'Ask'}</span>
              <h3 className="truncate font-medium">{title}</h3>
            </div>
            {risk ? (
              <Badge tone={risk === 'high' ? 'danger' : risk === 'medium' ? 'warning' : 'success'}>
                {risk}<span className="max-[339px]:hidden"> risk</span>
              </Badge>
            ) : null}
          </div>
          {description ? <p id={descId} className="mt-1 truncate text-sm text-slate-500">{description}</p> : null}
          {preview || children ? <div className="mt-2 text-sm">{preview ?? children}</div> : null}
          {details?.length ? (
            <dl className="mt-2 grid gap-1 text-sm">
              {details.map((item) => (
                <div key={item.label} className="flex justify-between gap-2">
                  <dt>{item.label}</dt>
                  <dd className="truncate">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {expiresIn ? (
            <p id={clockId} className="sr-only">Expires in {left} seconds unless approved. The clock pauses while the card is hovered or focused.</p>
          ) : null}
          {actions === 'card' ? <div className="mt-3">{buttons}</div> : null}
        </div>
      ) : (
        <p ref={resolvedRef} tabIndex={-1} className="p-4 text-sm outline-none">
          {current === 'approved' ? 'Approved' : 'Denied'}
          <span className="max-[339px]:hidden"> · just now</span>
        </p>
      )}
      {actions === 'tray' && current === 'pending' ? <div className="rounded-b-xl bg-slate-100 px-4 py-3 dark:bg-slate-800">{buttons}</div> : null}
      <div className="sr-only" aria-live="polite">{announce}</div>
    </section>
  );
}
