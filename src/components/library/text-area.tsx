import { TextareaHTMLAttributes } from 'react';
import { Textarea } from '../../ui/textarea';

export function TextArea({ label, hint, error, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string; error?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      {label ? <span>{label}</span> : null}
      <Textarea aria-invalid={Boolean(error) || undefined} {...props} />
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
      {error ? <span className="text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
