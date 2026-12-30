import { SelectHTMLAttributes } from 'react';
import { Select as SelectControl } from '../../ui/select';

export function Select({ label, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      {label ? <span>{label}</span> : null}
      <SelectControl aria-label={label} {...props}>
        {children}
      </SelectControl>
    </label>
  );
}
