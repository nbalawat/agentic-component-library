import { ReactNode } from 'react';
import { cn } from '../lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('relative max-w-full overflow-hidden rounded-md bg-slate-200 motion-reduce:animate-none dark:bg-slate-700', className)} aria-hidden>
    <span className="sheen-sweep pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent motion-reduce:hidden" />
  </div>;
}

export function Loading({ children, label = 'Loading', className }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className={cn('ui-sklc-loading', className)}>
      {children}
    </div>
  );
}
