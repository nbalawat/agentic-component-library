import { ReactNode } from 'react';
import { cn } from '../lib/cn';

const SPEAK: Record<string, string> = {
  '⌘': 'Command',
  '⇧': 'Shift',
  '⌥': 'Option',
  '⌃': 'Control',
  '↵': 'Enter',
  Esc: 'Escape',
};

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  const raw = typeof children === 'string' ? children : '';
  const spoken = raw
    .replace('mod', typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? 'Command' : 'Control')
    .split('')
    .map((char) => SPEAK[char] ?? char)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (
    <kbd className={cn('inline-flex whitespace-nowrap rounded border bg-slate-50 px-1.5 py-0.5 font-mono text-xs tabular-nums text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200', className)}>
      <span aria-hidden>{typeof children === 'string' && children === 'mod' ? (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl') : children}</span>
      {spoken ? <span className="sr-only">{spoken}</span> : null}
    </kbd>
  );
}
