import { useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';

export type PlanStep = {
  id: string;
  title: string;
  detail?: string;
  tool?: string;
  status?: 'pending' | 'active' | 'done' | 'failed';
  duration?: number;
  error?: string;
};

export function AgentPlan({
  steps,
  defaultSteps = [],
  status = 'draft',
  onChange,
  onRun,
  onCancel,
  onRetry,
  title,
  estimate,
  className,
}: {
  steps?: PlanStep[];
  defaultSteps?: PlanStep[];
  status?: 'draft' | 'running' | 'done';
  onChange?: (steps: PlanStep[]) => void;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
  onRetry?: (stepId: string) => void;
  title?: string;
  estimate?: string;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultSteps);
  const list = steps ?? internal;
  const update = (next: PlanStep[]) => {
    if (steps === undefined) setInternal(next);
    onChange?.(next);
  };
  return (
    <section className={cn('max-w-md rounded-2xl border bg-white p-4', className)}>
      <div className="mb-3 flex justify-between">
        <h2 className="font-semibold">{title || 'Plan'}</h2>
        {estimate ? <span className="text-xs text-slate-500">{estimate}</span> : null}
      </div>
      <ol aria-label={title || 'Plan'} className="space-y-2">
        {list.map((step, index) => (
          <li key={step.id} className="rounded-lg border p-2" aria-current={step.status === 'active' ? 'step' : undefined}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm font-medium">{index + 1}. {step.title}</div>
                {step.status ? <div className="text-xs text-slate-500">{step.status === 'done' ? 'Done' : step.status === 'active' ? 'In progress' : step.status === 'failed' ? 'Failed' : 'Pending'}</div> : null}
                {step.detail ? <div className="text-xs text-slate-500">{step.detail}</div> : null}
                {step.tool ? <code className="text-xs">{step.tool}</code> : null}
                {step.error ? <div className="text-xs text-red-600">{step.error}</div> : null}
              </div>
              {status === 'draft' ? (
                <Button size="sm" variant="ghost" aria-label={`Remove step ${index + 1}: ${step.title}`} onClick={() => update(list.filter((item) => item.id !== step.id))}>
                  Remove
                </Button>
              ) : null}
            </div>
            {step.status === 'failed' && onRetry ? (
              <Button size="sm" variant="secondary" onClick={() => onRetry(step.id)}>Retry from here</Button>
            ) : null}
          </li>
        ))}
      </ol>
      {status === 'draft' ? (
        <div className="mt-3 flex gap-2">
          <Button onClick={() => onRun?.(list)}>Run plan</Button>
          {onCancel ? <Button variant="secondary" onClick={onCancel}>Cancel</Button> : null}
        </div>
      ) : (
        <p className="mt-3 text-sm" aria-live="polite">{status === 'running' ? 'Running' : 'Done'}</p>
      )}
    </section>
  );
}
