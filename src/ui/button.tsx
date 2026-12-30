import { ButtonHTMLAttributes, ReactNode } from 'react';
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

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  disabled,
  children,
  type = 'button',
  ...props
}: Props) {
  const resolved = variant === 'default' ? 'primary' : variant;
  const base = 'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50';
  const variants: Record<Exclude<Variant, 'default'>, string> = {
    primary: 'bg-accent text-white hover:opacity-90 focus-visible:ring-accent',
    secondary: 'bg-white border border-slate-200 hover:bg-slate-50 focus-visible:ring-accent dark:bg-slate-900 dark:border-slate-700',
    ghost: 'bg-transparent hover:bg-slate-100 focus-visible:ring-accent dark:hover:bg-slate-800',
    destructive: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600',
  };
  const sizes: Record<Size, string> = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-9 px-4 text-sm',
    lg: 'h-10 px-5 text-base',
  };
  return (
    <button
      type={type}
      className={cn(base, variants[resolved], sizes[size], !children && 'w-9 px-0', className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden /> : icon}
      {children}
      {iconRight}
    </button>
  );
}
