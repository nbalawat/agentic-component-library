import { InputHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export function Checkbox({ className, label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className={cn('inline-flex items-center gap-2 text-sm', className)}>
      <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...props} />
      {label ? <span>{label}</span> : null}
    </label>
  );
}
