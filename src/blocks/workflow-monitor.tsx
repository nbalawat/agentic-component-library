import { useState } from 'react';
import { ComputerUse, type ComputerUseProps } from '../components/library/computer-use';
import { WorkflowRunTimeline } from '../components/library/workflow-run-timeline';
import { cn } from '../lib/cn';

export type WorkflowPhase = { id?: string; kind?: 'click' | 'entry' | 'page'; start?: number; end?: number; label?: string };
export type WorkflowRun = { id?: string; title?: string; name?: string; status?: string; start?: number; end?: number; phases?: WorkflowPhase[] };

export type WorkflowMonitorProps = {
  title?: string;
  agent: ComputerUseProps;
  runs: WorkflowRun[];
  from?: number | Date;
  to?: number | Date;
  now?: number;
  labels?: Partial<Record<string, string>>;
  onShift?: (dir: -1 | 1) => void;
  onOpen?: (id: string) => void;
  onTakeOver?: () => void;
  onHandBack?: () => void;
  className?: string;
};

export function WorkflowMonitor({ title = 'Workflow', agent, runs, from, to, now, labels, onShift, onOpen, onTakeOver, onHandBack, className }: WorkflowMonitorProps) {
  const [open, setOpen] = useState<string | null>(null);
  const opened = runs.find((run) => run.id === open);
  return (
    <section aria-label={title} className={cn('overflow-hidden rounded-xl border bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100', className)}>
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {onShift ? (
          <div className="flex gap-1">
            <button type="button" className="rounded-md border px-2 py-1 text-sm" onClick={() => onShift(-1)}>Earlier</button>
            <button type="button" className="rounded-md border px-2 py-1 text-sm" onClick={() => onShift(1)}>Later</button>
          </div>
        ) : null}
      </div>
      <div className="overflow-x-auto p-3">
        <ComputerUse
          {...agent}
          title="Agent browser"
          url={opened ? `${String(agent.url ?? 'https://vendors.example')}#${opened.id}` : agent.url}
          current={opened ? Math.min(1, Number(agent.current ?? 0)) : agent.current}
          control={agent.control}
          onTakeOver={() => { agent.onTakeOver?.(); onTakeOver?.(); }}
          onHandBack={() => { agent.onHandBack?.(); onHandBack?.(); }}
        >
          {opened ? (
            <div>
              <p className="text-lg font-medium">{opened.title ?? opened.name}</p>
              <p className="mt-1 text-sm text-slate-500">{opened.status}{opened.phases?.length ? ` · ${opened.phases.map((phase) => phase.label).filter(Boolean).join(', ')}` : ''}</p>
              <form className="mt-4 space-y-3 rounded-lg bg-white p-3 shadow-sm" onSubmit={(event) => event.preventDefault()}>
                <label className="block text-sm">Company name<input aria-label="Company name" placeholder="Northwind Labs" className="mt-1 h-9 w-full rounded-md border px-3" defaultValue="Northwind Labs" tabIndex={agent.control === 'you' ? 0 : -1} readOnly={agent.control !== 'you'} /></label>
                <label className="block text-sm">Vendor contact<input aria-label="Vendor contact" placeholder="name@company.example" className="mt-1 h-9 w-full rounded-md border px-3" defaultValue="mara@northwind.example" tabIndex={agent.control === 'you' ? 0 : -1} readOnly={agent.control !== 'you'} /></label>
              </form>
            </div>
          ) : agent.children}
        </ComputerUse>
      </div>
      <div className="overflow-x-auto bg-slate-50 p-3">
        <div className="min-w-[620px]">
        <WorkflowRunTimeline title="Log" runs={runs} from={from} to={to} now={now} labels={labels} onShift={onShift} onOpen={(id) => { setOpen(String(id)); onOpen?.(String(id)); }} />
        </div>
        {opened ? <p className="mt-2 text-sm text-slate-500">{opened.title ?? opened.name} · {opened.status}{opened.phases?.length ? ` · ${opened.phases.length} actions` : ''}</p> : null}
      </div>
    </section>
  );
}
