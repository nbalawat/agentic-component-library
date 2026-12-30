import { Spinner } from '../../ui/spinner';

export function ThinkingLoader({ label = 'Thinking' }: { label?: string }) {
  return (
    <div className="inline-flex items-center gap-2 text-sm text-slate-500">
      <Spinner label={label} />
      <span>{label}</span>
    </div>
  );
}
