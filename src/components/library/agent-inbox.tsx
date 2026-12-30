import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { asRecords, text } from './chart-data';

export type AgentInboxProps = {
  tasks?: unknown[];
  onApprove?: ((...args: any[]) => void);
  onReject?: ((...args: any[]) => void);
  onRetry?: ((...args: any[]) => void);
  onOpen?: ((...args: any[]) => void);
  title?: string;
  action?: ((...args: any[]) => void);
  view?: string;
  defaultView?: string;
  onViewChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentInbox({ tasks, onApprove, onReject, onRetry, onOpen, title = 'Needs you', className, children }: AgentInboxProps) {
  const list = asRecords(tasks).map((task, index) => ({
    id: text(task.id, String(index)),
    title: text(task.title, text(task.task, `Task ${index + 1}`)),
    status: text(task.status, 'waiting'),
    ask: text(task.ask, text(task.error)),
  }));
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section aria-label={title} className={cn('space-y-2', className)}>
      <h3 className="font-medium">{title} {list.length}</h3>
      {list.map((task) => {
        const expanded = open === task.id;
        return (
          <article key={task.id} className="rounded-xl border bg-white p-3">
            <button type="button" className="w-full text-left" aria-expanded={expanded} aria-label={`Open ${task.title}`} onClick={() => { setOpen(expanded ? null : task.id); onOpen?.(task); }}>
              <div className="font-medium">{task.title}</div>
              {task.ask ? <p className="text-xs text-slate-500">{task.ask}</p> : null}
            </button>
            {expanded ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {task.status === 'failed' ? (
                  <Button size="sm" onClick={() => onRetry?.(task)}>Retry</Button>
                ) : (
                  <>
                    <Button size="sm" onClick={() => onApprove?.(task)}>Approve</Button>
                    <Button size="sm" variant="secondary" onClick={() => onReject?.(task)}>Reject</Button>
                  </>
                )}
              </div>
            ) : null}
          </article>
        );
      })}
      {children}
    </section>
  );
}

export default AgentInbox;
