import { forwardRef, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { children?: ReactNode }>(
  function Card({ className = '', children, ...props }, ref) {
    return (
      <div ref={ref} className={cn('rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900', className)} {...props}>
        {children}
      </div>
    );
  },
);
