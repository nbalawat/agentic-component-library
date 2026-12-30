import { ButtonHTMLAttributes, ReactNode, forwardRef } from 'react';
import { cn } from '../lib/cn';

type Variant = 'default' | 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button({
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  disabled,
  children,
  type = 'button',
  onClick,
  ...props
}, ref) {
  const resolved = variant === 'default' ? 'primary' : variant;
  const base = 'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-md font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 pointer-coarse:min-h-9';
  const variants: Record<Exclude<Variant, 'default'>, string> = {
    primary: 'bg-accent text-white hover:opacity-90 focus-visible:ring-accent',
    secondary: 'bg-white border border-slate-200 hover:bg-slate-50 focus-visible:ring-accent dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100',
    ghost: 'bg-transparent hover:bg-slate-100 focus-visible:ring-accent dark:hover:bg-slate-800 dark:text-slate-100',
    destructive: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600',
  };
  const sizes: Record<Size, string> = {
    sm: 'h-8 px-3 text-sm pointer-coarse:h-9',
    md: 'h-9 px-4 text-sm pointer-coarse:h-10',
    lg: 'h-10 px-5 text-base pointer-coarse:h-11',
  };
  return (
    <button
      ref={ref}
      type={type}
      className={cn(base, variants[resolved], sizes[size], !children && 'w-9 px-0', className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      onClick={(event) => {
        if (loading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      {...props}
    >
      {loading ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" aria-hidden /> : icon}
      <span className={cn('transition-[filter,opacity] duration-150 motion-reduce:transition-none', loading && 'relative')}>
        {children}
        {loading ? <span className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/40 to-transparent motion-reduce:hidden" aria-hidden /> : null}
      </span>
      {iconRight}
    </button>
  );
});
