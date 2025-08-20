import { cn } from './utils';
import { InputHTMLAttributes } from 'react';
export function Input({ className='', ...p }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn('h-9 w-full rounded-md border px-3 text-sm outline-none focus:ring-2 focus:ring-accent/40', className)} {...p} />;
}
