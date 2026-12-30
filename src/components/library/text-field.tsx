import { InputHTMLAttributes } from 'react';
import { Input } from '../../ui/input';

export function TextField({ label, hint, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; error?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      {label ? <span>{label}</span> : null}
      <Input aria-invalid={Boolean(error) || undefined} {...props} />
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
      {error ? <span className="text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
