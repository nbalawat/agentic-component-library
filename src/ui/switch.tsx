import { ReactNode, useId, useState } from 'react';
import { cn } from '../lib/cn';

export function Switch({
  checked,
  defaultChecked,
  onCheckedChange,
  onChange,
  label,
  description,
  placement = 'start',
  size = 'md',
  disabled,
  name,
  className,
  'aria-label': ariaLabel,
}: {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onChange?: ((checked: boolean) => void) | ((event: React.ChangeEvent<HTMLInputElement>) => void);
  label?: ReactNode;
  description?: ReactNode;
  placement?: 'start' | 'end';
  size?: 'sm' | 'md';
  disabled?: boolean;
  name?: string;
  className?: string;
  'aria-label'?: string;
}) {
  const id = useId();
  const descId = useId();
  const [inner, setInner] = useState(Boolean(defaultChecked));
  const on = checked ?? inner;
  const toggle = (next: boolean, event?: React.ChangeEvent<HTMLInputElement>) => {
    if (checked === undefined) setInner(next);
    onCheckedChange?.(next);
    if (onChange) {
      if (event && onChange.length !== 1) (onChange as (event: React.ChangeEvent<HTMLInputElement>) => void)(event);
      else (onChange as (checked: boolean) => void)(next);
    }
  };
  const track = size === 'sm' ? 'h-4 w-[26px]' : 'h-5 w-8 pointer-coarse:h-6 pointer-coarse:w-10';
  const thumb = size === 'sm' ? 'h-3 w-3' : 'h-4 w-4 pointer-coarse:h-5 pointer-coarse:w-5';
  const travel = size === 'sm' ? 'translate-x-2.5' : 'translate-x-3 pointer-coarse:translate-x-4';

  const control = (
    <span className={cn('relative inline-flex shrink-0 items-center rounded-full px-0.5 transition-colors motion-reduce:transition-none', track, on ? 'bg-accent' : 'bg-slate-300 dark:bg-slate-600')}>
      <input
        id={id}
        type="checkbox"
        role="switch"
        name={name}
        checked={on}
        disabled={disabled}
        aria-label={typeof label === 'string' ? label : ariaLabel}
        aria-describedby={description ? descId : undefined}
        className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
        onChange={(event) => toggle(event.target.checked, event)}
      />
      <span className={cn('rounded-full bg-white shadow transition-transform motion-reduce:transition-none peer-active:scale-x-110 peer-focus-visible:ring-2 peer-focus-visible:ring-accent', thumb, on && travel)} />
    </span>
  );

  if (!label && !description) {
    return <span className={cn('inline-flex', className)}>{control}</span>;
  }

  return (
    <label htmlFor={id} className={cn('inline-flex items-start gap-2 text-sm', placement === 'end' && 'w-full justify-between', className)}>
      {placement === 'start' ? control : null}
      <span className="min-w-0">
        {label ? <span className="block font-medium">{label}</span> : null}
        {description ? <span id={descId} className="block text-xs text-slate-500">{description}</span> : null}
      </span>
      {placement === 'end' ? control : null}
    </label>
  );
}
