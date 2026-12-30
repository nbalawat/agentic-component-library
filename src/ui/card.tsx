import { createElement, forwardRef, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article' | 'li';
  interactive?: boolean;
  selected?: boolean;
  children?: ReactNode;
};

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { className = '', children, as = 'div', interactive, selected, ...props },
  ref,
) {
  return createElement(
    as,
    {
      ref,
      className: cn(
        'rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900',
        interactive && 'transition-shadow duration-150 hover:shadow-md motion-reduce:transition-none',
        selected && 'border-slate-400 bg-slate-50 dark:bg-slate-800',
        className,
      ),
      ...(selected ? { 'aria-current': 'true' } : {}),
      ...props,
    },
    children,
  );
});

export function CardHeader({
  title,
  description,
  icon,
  action,
  titleAs = 'h3',
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  titleAs?: 'h2' | 'h3' | 'h4' | 'p';
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start gap-3 p-4', className)}>
      {icon}
      <div className="min-w-0 flex-1">
        {title ? createElement(titleAs, { className: 'break-words font-medium' }, title) : null}
        {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        {children}
      </div>
      {action}
    </div>
  );
}

export function CardContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-4 pb-4', className)} {...props}>{children}</div>;
}

export function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-wrap items-center gap-2 px-4 pb-4 text-xs text-slate-500', className)} {...props}>{children}</div>;
}
