import { cn } from '../lib/cn';

export function Switch({
  checked,
  onCheckedChange,
  label,
  className,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={cn('inline-flex h-6 w-10 items-center rounded-full px-0.5', checked ? 'bg-accent' : 'bg-slate-300', className)}
      onClick={() => onCheckedChange(!checked)}
    >
      <span className={cn('h-5 w-5 rounded-full bg-white transition-transform', checked && 'translate-x-4')} />
    </button>
  );
}
