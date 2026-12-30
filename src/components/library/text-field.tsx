import { InputHTMLAttributes, ReactNode, useId, useState } from 'react';
import { Input } from '../../ui/input';
import { cn } from '../../lib/cn';

export function TextField({
  label,
  hint,
  error,
  prefix,
  suffix,
  size = 'md',
  optional = false,
  clearable = false,
  copyable = false,
  counter = false,
  onClear,
  inputClassName,
  className,
  id,
  type = 'text',
  value,
  defaultValue,
  onChange,
  maxLength,
  disabled,
  readOnly,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  optional?: boolean;
  clearable?: boolean;
  copyable?: boolean;
  counter?: boolean;
  onClear?: () => void;
  inputClassName?: string;
}) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = `${fieldId}-hint`;
  const [internal, setInternal] = useState(String(defaultValue ?? ''));
  const current = value === undefined ? internal : String(value);
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState(false);
  const password = type === 'password';
  const height = size === 'sm' ? 'h-7' : size === 'lg' ? 'h-9' : 'h-8';

  const setValue = (next: string, event?: React.ChangeEvent<HTMLInputElement>) => {
    if (value === undefined) setInternal(next);
    if (event) onChange?.(event);
  };

  return (
    <div className={cn('grid gap-1 text-sm', className)}>
      {label ? (
        <label htmlFor={fieldId} className="flex items-center gap-2">
          {label}
          {optional ? <span className="text-xs text-slate-500">Optional</span> : null}
          {counter && maxLength ? <span className={cn('ml-auto text-xs', current.length > maxLength ? 'text-red-600' : 'text-slate-500')}>{current.length}/{maxLength}</span> : null}
        </label>
      ) : null}
      <div className={cn('flex items-center gap-1 rounded-md border px-2', height, error && 'border-red-500')}>
        {prefix ? <span className="shrink-0 text-xs text-slate-500">{prefix}</span> : null}
        <Input
          id={fieldId}
          type={password && reveal ? 'text' : type}
          className={cn('h-full border-0 px-0 focus:ring-0', inputClassName)}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={hint || error ? hintId : undefined}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          maxLength={maxLength}
          disabled={disabled}
          readOnly={readOnly}
          dir="auto"
          onChange={(event) => setValue(event.target.value, event)}
          {...props}
          onKeyDown={(event) => {
            if (clearable && event.key === 'Escape' && current) {
              event.preventDefault();
              if (value === undefined) setInternal('');
              onClear?.();
            }
            props.onKeyDown?.(event);
          }}
        />
        {suffix ? <span className="shrink-0 text-xs text-slate-500">{suffix}</span> : null}
        {clearable && current ? (
          <button type="button" className="text-xs" aria-label="Clear" onClick={() => { if (value === undefined) setInternal(''); onClear?.(); }}>×</button>
        ) : null}
        {password ? (
          <button type="button" className="text-xs" aria-pressed={reveal} onClick={() => setReveal((value) => !value)}>{reveal ? 'Hide' : 'Show'}</button>
        ) : null}
        {copyable ? (
          <button
            type="button"
            className="text-xs"
            aria-label={copied ? 'Copied' : 'Copy'}
            onClick={async () => {
              try { await navigator.clipboard?.writeText(current); } catch { /* ignore */ }
              setCopied(true);
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        ) : null}
      </div>
      {error || hint ? <span id={hintId} className={cn('text-xs', error ? 'text-red-600' : 'text-slate-500')} aria-live={error ? 'polite' : undefined}>{error ?? hint}</span> : null}
    </div>
  );
}
