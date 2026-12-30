import { ReactNode } from 'react';
import { cn } from '../lib/cn';

export function EmptyState({ title, description, action, className }: { title: string; description?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-xl border border-dashed p-8 text-center dark:border-slate-700', className)}>
      <h3 className="font-medium">{title}</h3>
      {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
