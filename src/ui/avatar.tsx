import { useState } from 'react';
import { cn } from '../lib/cn';

const tones = ['bg-sky-100 text-sky-800', 'bg-emerald-100 text-emerald-800', 'bg-amber-100 text-amber-800', 'bg-violet-100 text-violet-800'];
const SKIP = new Set(['III', 'II', 'IV', 'JR', 'JR.', 'SR', 'SR.']);

function toneFor(seed: string) {
  let hash = 0;
  for (const char of seed) hash = (hash + char.charCodeAt(0)) % tones.length;
  return tones[hash];
}

function graphemes(value: string) {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)].map((part) => part.segment);
  }
  return [...value];
}

function initialsOf(name: string) {
  const words = name
    .split(/\s+/)
    .map((part) => part.replace(/^["'([{]+|[)"'\]}]+$/g, ''))
    .filter((part) => part && !SKIP.has(part.toUpperCase()));
  if (!words.length) return '';
  const first = graphemes(words[0])[0] ?? '';
  const last = words.length > 1 ? graphemes(words[words.length - 1])[0] ?? '' : '';
  return `${first}${last}`.toUpperCase();
}

export function Avatar({
  name,
  src,
  seed,
  size = 28,
  status,
  shape = 'circle',
  kind = 'person',
  color,
  working = false,
  className,
  'aria-hidden': ariaHidden,
}: {
  name: string;
  src?: string;
  seed?: string;
  size?: number;
  status?: 'online' | 'away' | 'busy' | 'offline';
  shape?: 'circle' | 'square';
  kind?: 'person' | 'agent';
  color?: string;
  working?: boolean;
  className?: string;
  'aria-hidden'?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const initials = initialsOf(name);
  const rounded = kind === 'agent' || shape === 'square' ? 'rounded-md' : 'rounded-full';
  const label = status ? `${name}, ${status}` : name;
  const showImage = Boolean(src) && !failed;

  return (
    <span
      role={ariaHidden ? undefined : 'img'}
      aria-label={ariaHidden ? undefined : label}
      aria-hidden={ariaHidden || undefined}
      className={cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden text-[10px] font-semibold', rounded, toneFor(seed || name), className)}
      style={{ width: size, height: size }}
    >
      {kind === 'agent' && !showImage ? (
        <span className="grid grid-cols-3 gap-px" aria-hidden>
          {Array.from({ length: 9 }, (_, index) => (
            <span
              key={index}
              className={cn('h-1 w-1 rounded-[1px]', working && 'motion-reduce:animate-none')}
              style={{ background: color ?? '#0f172a', animation: working ? `pixel-twinkle 1.2s ease-in-out ${(Math.floor(index / 3) + (index % 3)) * 80}ms infinite` : undefined }}
            />
          ))}
        </span>
      ) : showImage ? (
        <img src={src} alt="" className="h-full w-full object-cover opacity-0 transition-opacity duration-200 motion-reduce:opacity-100 motion-reduce:transition-none" onLoad={(event) => { event.currentTarget.style.opacity = '1'; }} onError={() => setFailed(true)} />
      ) : (
        <span aria-hidden>{initials}</span>
      )}
      {status ? (
        <span
          aria-hidden
          className={cn(
            'absolute bottom-0 right-0 h-2 w-2 rounded-full border border-white rtl:left-0 rtl:right-auto',
            status === 'online' ? 'bg-emerald-500' : status === 'away' || status === 'busy' ? 'bg-amber-500' : 'bg-slate-400',
          )}
        />
      ) : null}
    </span>
  );
}

export function AvatarGroup({
  children,
  max = 4,
  total,
  label,
  className,
}: {
  children: React.ReactNode;
  max?: number;
  total?: number;
  label: string;
  className?: string;
}) {
  const items = Array.isArray(children) ? children : [children];
  const shown = items.slice(0, max);
  const extra = Math.max(0, (total ?? items.length) - shown.length);
  return (
    <span role="group" aria-label={label} className={cn('inline-flex items-center', className)}>
      {shown.map((child, index) => (
        <span key={index} className={cn(index > 0 && '-ml-2 rtl:ml-0 rtl:-mr-2')}>{child}</span>
      ))}
      {extra ? <span className="ml-1 text-xs text-slate-500">+{extra > 99 ? '99+' : extra}<span className="sr-only"> more</span></span> : null}
    </span>
  );
}
