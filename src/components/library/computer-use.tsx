import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { asRecords, num, text } from './chart-data';
import { usePrefersReducedMotion } from '../../lib/motion';

export type ComputerUseProps = {
  agent?: unknown;
  model?: unknown;
  url?: string;
  steps?: unknown[];
  current?: number;
  status?: string;
  cursor?: unknown;
  control?: string;
  onTakeOver?: ((...args: any[]) => void);
  onHandBack?: ((...args: any[]) => void);
  children?: React.ReactNode;
  title?: string;
  className?: string;
};

export function ComputerUse({
  agent,
  model,
  url,
  steps,
  current = 0,
  status = 'running',
  cursor,
  control,
  onTakeOver,
  onHandBack,
  children,
  title = 'Computer Use',
  className,
}: ComputerUseProps) {
  const reduced = usePrefersReducedMotion();
  const [held, setHeld] = useState(control ?? 'agent');
  const list = asRecords(steps).map((step, index) => ({
    title: text(step.label, text(step.title, text(step.name, `Step ${index + 1}`))),
    detail: text(step.detail),
  }));
  const who = text(agent, typeof agent === 'object' && agent && 'name' in agent ? String((agent as { name?: string }).name) : 'Agent');
  const modelName = text(model, typeof model === 'object' && model && 'name' in model ? String((model as { name?: string }).name) : '');
  const yours = held === 'you';
  const cursorRecord = cursor && typeof cursor === 'object' ? (cursor as Record<string, unknown>) : {};
  const cursorLeft = num(cursorRecord.x, 18 + (current % 3) * 22);
  const cursorTop = num(cursorRecord.y, 28 + (current % 2) * 18);
  const badge = yours ? "You're in control" : status === 'done' ? 'Done' : status === 'failed' ? 'Stopped' : 'Working';
  const stepState = (index: number) => {
    if (yours && index === current) return 'paused';
    if (index < current || status === 'done') return 'done';
    if (index === current) return status === 'failed' ? 'stopped' : 'in progress';
    return 'waiting';
  };
  return (
    <section aria-label={title} className={cn('overflow-hidden rounded-xl border bg-white dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-center gap-2 border-b bg-slate-50 px-3 py-2 text-xs text-slate-500">
        <span className="flex gap-1" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-rose-300" />
          <span className="h-2 w-2 rounded-full bg-amber-300" />
          <span className="h-2 w-2 rounded-full bg-emerald-300" />
        </span>
        <span className="truncate">{url ?? 'about:blank'}</span>
        <span aria-hidden data-line={yours ? 'held' : 'live'} className={cn('h-0.5 w-8 rounded-full', yours ? 'bg-orange-500' : 'bg-pink-400')} />
        <span className="ml-auto flex min-w-0 items-center gap-1 truncate">
          {status === 'running' && !yours ? (
            <span className={cn('grid h-3 w-3 grid-cols-3 gap-px', !reduced && 'pixel-twinkle')} aria-hidden data-mark={reduced ? 'still' : 'twinkle'}>
              {Array.from({ length: 9 }, (_, index) => <span key={index} className="rounded-[1px] bg-slate-700" />)}
            </span>
          ) : null}
          {who}{modelName ? ` · ${modelName}` : ''}
        </span>
        <span aria-live="polite" className="rounded-full bg-white px-2 py-0.5 text-slate-700">{badge}</span>
        {yours ? (
          <Button size="sm" variant="secondary" onClick={() => { setHeld('agent'); onHandBack?.(); }}>Hand back</Button>
        ) : (
          <Button size="sm" onClick={() => { setHeld('you'); onTakeOver?.(); }}>Take over</Button>
        )}
      </div>
      {yours ? <div aria-hidden data-line="held" className="h-1 w-full bg-orange-500" /> : <div aria-hidden data-line="live" className="h-1 w-full bg-pink-400" />}
      <div className="grid min-h-[240px] gap-3 p-4 md:grid-cols-[1fr_200px]">
        <div className="relative aspect-[2/1] overflow-hidden rounded-lg border bg-slate-50 p-4 max-[420px]:aspect-[16/10]">
          {children ?? (
            <>
              <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                <span>Vendor portal</span>
                <span className="rounded-full bg-white px-2 py-0.5">Step {Math.min(current + 1, Math.max(list.length, 1))} of {Math.max(list.length, 1)}</span>
              </div>
              <p className={cn('truncate text-lg font-medium text-slate-900', status === 'running' && !yours && !reduced && 'shimmer-slide')}>{list[current]?.title ?? 'Waiting'}</p>
              {list[current]?.detail ? <p className="mt-1 truncate text-sm text-slate-500 max-[420px]:hidden">{list[current].detail}</p> : null}
              <form className="mt-4 space-y-3 rounded-lg bg-white p-3 shadow-sm" onSubmit={(event) => event.preventDefault()}>
                <label className="block text-sm">Company name<input aria-label="Company name" placeholder="Northwind Labs" className="mt-1 h-9 w-full rounded-md border px-3" defaultValue="Northwind Labs" readOnly={!yours} tabIndex={yours ? 0 : -1} /></label>
                <label className="block text-sm">Vendor contact<input aria-label="Vendor contact" placeholder="name@company.example" className="mt-1 h-9 w-full rounded-md border px-3" defaultValue="mara@northwind.example" readOnly={!yours} tabIndex={yours ? 0 : -1} /></label>
                <label className="block text-sm">Notes<textarea aria-label="Notes" placeholder="What should the agent record?" className="mt-1 min-h-16 w-full rounded-md border p-2" defaultValue="Onboarding the billing contact for the vendor portal." readOnly={!yours} tabIndex={yours ? 0 : -1} /></label>
                <button type="submit" className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white" disabled={!yours} tabIndex={yours ? 0 : -1}>Submit vendor</button>
              </form>
            </>
          )}
          {status !== 'done' ? (
            <span
              aria-hidden
              className={cn('pointer-events-none absolute', yours && 'opacity-50', !reduced && 'transition-all duration-500')}
              style={{ left: `${cursorLeft}%`, top: `${cursorTop}%` }}
              data-cursor={reduced ? 'still' : 'glide'}
            >
              <span className={cn('block h-4 w-4 rounded-full border-2 border-white bg-sky-600 shadow', status === 'running' && !reduced && 'scale-90')} data-press={status === 'running' && !reduced ? 'true' : 'false'} />
              <span className="absolute left-4 top-3 whitespace-nowrap rounded bg-sky-700 px-1.5 py-0.5 text-[10px] text-white">{who}</span>
            </span>
          ) : null}
        </div>
        <ol aria-label="Steps" className="space-y-2 text-sm">
          {list.map((step, index) => (
            <li key={step.title} aria-current={index === current ? 'step' : undefined} className={cn('rounded-md border px-2 py-1', index === current ? 'border-sky-400 bg-sky-50' : 'sr-only')}>
              <span className="block truncate">{index + 1}. {step.title}</span>
              <span className="text-xs text-slate-500">{stepState(index)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default ComputerUse;
