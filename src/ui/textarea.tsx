import { cn } from './utils';
import { TextareaHTMLAttributes } from 'react';
export function Textarea({ className='', ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn('w-full rounded-md border p-3 text-sm outline-none focus:ring-2 focus:ring-accent/40', className)} {...p}/>;
}
