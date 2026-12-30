import { cn } from '../lib/cn';

const tones = ['bg-sky-100 text-sky-800', 'bg-emerald-100 text-emerald-800', 'bg-amber-100 text-amber-800', 'bg-violet-100 text-violet-800'];

function toneFor(seed: string) {
  let hash = 0;
  for (const char of seed) hash = (hash + char.charCodeAt(0)) % tones.length;
  return tones[hash];
}

export function Avatar({
  name,
  src,
  seed,
  size = 28,
  status,
  className,
}: {
  name: string;
  src?: string;
  seed?: string;
  size?: number;
  status?: 'online' | 'busy' | 'offline';
  className?: string;
}) {
  const initials = name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-[10px] font-semibold', toneFor(seed || name), className)} style={{ width: size, height: size }} aria-hidden={false}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <span aria-hidden>{initials}</span>}
      <span className="sr-only">{name}</span>
      {status ? <span className={cn('absolute bottom-0 right-0 h-2 w-2 rounded-full border border-white', status === 'online' ? 'bg-emerald-500' : status === 'busy' ? 'bg-amber-500' : 'bg-slate-400')} /> : null}
    </span>
  );
}
