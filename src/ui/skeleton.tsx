import { cn } from '../lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-slate-200 motion-reduce:animate-none dark:bg-slate-700', className)} aria-hidden />;
}
