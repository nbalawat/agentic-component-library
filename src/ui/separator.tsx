import { cn } from '../lib/cn';

export function Separator({ orientation = 'horizontal', className }: { orientation?: 'horizontal' | 'vertical'; className?: string }) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn(orientation === 'horizontal' ? 'h-px w-full bg-slate-200' : 'h-full w-px bg-slate-200', className)}
    />
  );
}
