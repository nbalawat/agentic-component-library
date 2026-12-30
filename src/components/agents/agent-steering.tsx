import { useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';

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
  return (
    <section className={cn('max-w-md rounded-2xl border bg-white p-4', className)}>
      <h2 className="font-semibold">{title}</h2>
      {agent ? <p className="text-xs text-slate-500">{agent}</p> : null}
      <ol aria-label="Plan" className="mt-3 space-y-2">
        {steps.map((step) => (
          <li key={step.id} aria-current={step.status === 'active' ? 'step' : undefined} className="rounded-lg border p-2 text-sm">
            {step.title}
            {step.notes?.map((note) => <div key={note.id} className="text-xs text-slate-500">{note.text}</div>)}
          </li>
        ))}
      </ol>
      <ul className="mt-3 space-y-1">
        {queue.map((note) => (
          <li key={note.id} className="flex items-center justify-between text-sm">
            <span>{note.text}</span>
            <span className="flex gap-1">
              <Button size="sm" variant="ghost" onClick={() => onInterrupt?.(note.text, note.id)}>Now</Button>
              <Button size="sm" variant="ghost" aria-label={`Remove ${note.text}`} onClick={() => onRemove?.(note.id)}>✕</Button>
            </span>
          </li>
        ))}
      </ul>
      {status !== 'done' ? (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            onQueue?.(draft.trim());
            setDraft('');
          }}
        >
          <input aria-label="Steer the agent" className="h-9 flex-1 rounded-md border px-3 text-sm" placeholder={placeholder} value={draft} onChange={(event) => setDraft(event.target.value)} />
          <Button type="submit">Queue</Button>
        </form>
      ) : null}
      <div className="mt-2">
        {status === 'running' && onPause ? <Button variant="secondary" onClick={onPause}>Pause</Button> : null}
        {status === 'paused' && onResume ? <Button variant="secondary" onClick={onResume}>Resume</Button> : null}
      </div>
    </section>
  );
}
