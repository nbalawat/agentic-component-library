import { useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type SteerStep = { id: string; title: string; status?: 'done' | 'active' | 'pending'; duration?: number; notes?: { id: string; text: string }[] };
export type SteerNote = { id: string; text: string };

export function AgentSteering({
  title,
  agent,
  steps,
  queue,
  status = 'running',
  onQueue,
  onInterrupt,
  onRemove,
  onPause,
  onResume,
  placeholder = 'Steer the agent…',
  className,
}: {
  title?: string;
  agent?: string;
  steps: SteerStep[];
  queue: SteerNote[];
  status?: 'running' | 'paused' | 'done';
  onQueue?: (text: string) => void;
  onInterrupt?: (text: string, queuedId?: string) => void;
  onRemove?: (id: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  placeholder?: string;
  className?: string;
}) {
  const [draft, setDraft] = useState('');
  const [live, setLive] = useState('');
  const reduced = usePrefersReducedMotion();
  const queueNote = () => {
    if (!draft.trim() || !onQueue) return;
    onQueue(draft.trim());
    setLive(`Queued: ${draft.trim()}`);
    setDraft('');
  };
  return (
    <section className={cn('max-w-[460px] min-w-0 rounded-2xl border bg-white p-4 max-[380px]:p-3 dark:border-slate-700 dark:bg-slate-900', className)}>
      <h2 className="font-semibold dark:text-slate-100">{title}</h2>
      {agent ? <p className="text-xs text-slate-500">{agent}</p> : null}
      <ol aria-label="Plan" className="mt-3 space-y-2">
        {steps.map((step) => (
          <li key={step.id} aria-current={step.status === 'active' ? 'step' : undefined} data-landed={step.status === 'active' && (live.startsWith('Applied') || live.startsWith('Interrupted')) ? 'true' : undefined} className={cn('rounded-lg border p-2 text-sm dark:border-slate-700 dark:text-slate-100', step.status === 'active' && !reduced && 'shimmer-slide', step.status === 'active' && live && !reduced && 'bg-sky-50 transition-colors duration-500')}>
            <span>{step.status === 'done' ? <span className={cn(!reduced && 'check-pop')}>Done </span> : step.status === 'active' ? <span>Active </span> : null}{step.title}</span>
            {step.notes?.map((note) => <div key={note.id} data-glide={reduced ? 'still' : 'in'} className={cn('text-xs text-slate-500', !reduced && 'transition-[transform,opacity] duration-[620ms]')}>{note.text}</div>)}
          </li>
        ))}
      </ol>
      <ul className={cn('mt-3 space-y-1 overflow-hidden', !reduced && 'transition-[max-height] duration-300')} style={{ maxHeight: queue.length ? `${queue.length * 48}px` : 0 }}>
        {queue.map((note) => (
          <li key={note.id} className="flex items-center justify-between text-sm">
            <span>{note.text}</span>
            <span className="flex gap-1">
              <Button size="sm" variant="ghost" className="pointer-coarse:min-h-11" aria-label={`Apply now: ${note.text}`} onClick={() => { onInterrupt?.(note.text, note.id); setLive(`Applied now: ${note.text}`); }}>Now</Button>
              <Button size="sm" variant="ghost" className="pointer-coarse:min-h-11" aria-label={`Remove ${note.text}`} onClick={() => onRemove?.(note.id)}>✕</Button>
            </span>
          </li>
        ))}
      </ul>
      {status !== 'done' && onQueue ? (
        <form
          className="mt-3 flex min-w-0 flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            queueNote();
          }}
        >
          <textarea
            aria-label="Steer the agent"
            aria-describedby="steer-hint"
            className="min-h-9 min-w-0 flex-1 rounded-md border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
            placeholder={placeholder}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                setDraft('');
              }
              if (event.key === 'Enter' && event.shiftKey) return;
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                if (!draft.trim()) return;
                onInterrupt?.(draft.trim());
                setLive(`Interrupted: ${draft.trim()}`);
                setDraft('');
                return;
              }
              if (event.key === 'Enter') {
                event.preventDefault();
                queueNote();
              }
            }}
          />
          <Button type="submit" className="shrink-0" aria-label="Queue for the next step">Queue</Button>
        </form>
      ) : null}
      <p id="steer-hint" className="mt-1 text-xs text-slate-500">Enter queues the note. Ctrl+Enter applies it now. Shift+Enter starts a new line. Escape clears the field.</p>
      <div className="mt-2">
        {status === 'running' && onPause ? <Button variant="secondary" aria-label="Pause" onClick={onPause}>Pause</Button> : null}
        {status === 'paused' && onResume ? <Button variant="secondary" aria-label="Resume" onClick={onResume}>Resume</Button> : null}
      </div>
      <p className="sr-only" aria-live="polite">{live}</p>
    </section>
  );
}
