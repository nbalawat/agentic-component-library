import { ReactNode, useId, useState } from 'react';
import { cn } from '../lib/cn';

export function Tooltip({ content, children, className }: { content: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined}>{children}</span>
      {open ? (
        <span id={id} role="tooltip" className="absolute bottom-full left-1/2 z-20 mb-1 -translate-x-1/2 rounded bg-slate-900 px-2 py-1 text-xs text-white">
          {content}
        </span>
      ) : null}
    </span>
  );
}
