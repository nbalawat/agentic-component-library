import { ReactNode } from 'react';
import { cn } from '../lib/cn';

export function EmptyState({ title, description, action, icon, className }: { title: string; description?: string; action?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <div role="status" className={cn('mx-auto max-w-[430px] rounded-xl border border-dashed p-8 text-center max-[560px]:px-[18px] max-[560px]:pt-9 dark:border-slate-700', className)}>
      {icon ? <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-slate-500" aria-hidden>{icon}</div> : null}
      <h3 className="break-words text-balance font-medium">{title}</h3>
      {description ? <p className="mt-1 text-balance text-sm text-slate-500">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
