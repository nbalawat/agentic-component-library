import { cn } from './utils';
import { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default'|'secondary'|'ghost'; size?: 'sm'|'md'|'lg' };
export function Button({ className, variant='default', size='md', ...props }: Props) {
  const base = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50';
  const variants: Record<string,string> = {
    default: 'bg-accent text-white hover:opacity-90 focus:ring-accent',
    secondary: 'bg-white border hover:bg-slate-50 focus:ring-accent',
    ghost: 'bg-transparent hover:bg-slate-100'
  };
  const sizes: Record<string,string> = { sm: 'h-8 px-3 text-sm', md: 'h-9 px-4 text-sm', lg: 'h-10 px-5 text-base' };
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}
