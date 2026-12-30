import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type RunWindowProps = {
  range?: unknown;
  start?: number;
  end?: number;
  now?: number;
  onChange?: ((...args: any[]) => void);
  step?: number;
  agent?: unknown;
  label?: string;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  onAction?: () => void;
  className?: string;
  children?: React.ReactNode;
};

function clock(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function RunWindow({ range, start = 9, end, now = 14, onChange, step = 1, agent, title = 'Run Window', label, onAction, className, children }: RunWindowProps) {
  const bounds = Array.isArray(range) ? [Number(range[0]) || 0, Number(range[1]) || 24] : [0, 24];
  const scale = bounds[1] > 24 || bounds[0] > 24;
  const fromBound = scale ? bounds[0] : bounds[0] * (bounds[1] <= 24 ? 60 : 1);
  const toBound = scale ? bounds[1] : bounds[1] * (bounds[1] <= 24 ? 60 : 1);
  const toMinutes = (value: number) => (scale || value > 24 ? value : value * 60);
  const [innerStart, setInnerStart] = useState(toMinutes(start));
  const [innerEnd, setInnerEnd] = useState(toMinutes(end ?? Math.min(24, start + 1)));
  const from = Math.min(toBound, Math.max(fromBound, innerStart));
  const currentEnd = Math.min(toBound, Math.max(from + step * 2, innerEnd));
  const nowMin = toMinutes(now);
  const span = Math.max(1, toBound - fromBound);
  const who = typeof agent === 'string' ? agent : agent && typeof agent === 'object' ? String((agent as { name?: string }).name ?? '') : '';
  const reduced = usePrefersReducedMotion();
  const move = (nextStart: number, nextEnd: number) => {
    const snappedStart = Math.round(nextStart / step) * step;
    const snappedEnd = Math.round(nextEnd / step) * step;
    setInnerStart(snappedStart);
    setInnerEnd(snappedEnd);
    onChange?.(snappedStart, snappedEnd);
  };
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'glide'} className={cn('@container rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold dark:text-slate-100">{title}</h3>
        {onAction ? <button type="button" className="text-xs" onClick={onAction}>Open</button> : null}
      </div>
      <div className="relative mt-3 h-10 rounded-lg bg-slate-50 dark:bg-slate-800">
        <span className={cn('absolute top-2 h-6 overflow-hidden rounded-md bg-sky-200', !reduced && 'transition-[left,width] duration-300')} style={{ left: `${((from - fromBound) / span) * 100}%`, width: `${((currentEnd - from) / span) * 100}%` }}>
          {nowMin >= from && nowMin <= currentEnd && !reduced ? <span className="sheen-sweep absolute inset-y-0 w-8 bg-white/50" /> : null}
        </span>
        <span className="absolute top-0 h-10 w-px bg-slate-900 dark:bg-slate-100" style={{ left: `${((nowMin - fromBound) / span) * 100}%` }} aria-hidden />
        <button
          type="button"
          role="slider"
          aria-label={`${clock(from)} to ${clock(currentEnd)}`}
          aria-valuemin={fromBound}
          aria-valuemax={toBound}
          aria-valuenow={from}
          aria-valuetext={`${clock(from)} to ${clock(currentEnd)}`}
          className="absolute top-2 h-6 rounded-md focus-visible:ring-2 focus-visible:ring-sky-500"
          style={{ left: `${((from - fromBound) / span) * 100}%`, width: `${((currentEnd - from) / span) * 100}%` }}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const delta = (event.shiftKey ? 30 : step) * (event.key === 'ArrowRight' ? 1 : -1);
            move(from + delta, currentEnd + delta);
          }}
          onPointerDown={(event) => {
            const track = event.currentTarget.parentElement;
            if (!track) return;
            const origin = event.clientX;
            const startFrom = from;
            const startEnd = currentEnd;
            const width = track.getBoundingClientRect().width || 1;
            const onMove = (moveEvent: PointerEvent) => {
              const delta = Math.round((((moveEvent.clientX - origin) / width) * span) / step) * step;
              move(startFrom + delta, startEnd + delta);
            };
            const onUp = () => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
          }}
        >
          {who ? (
            <span className="inline-flex items-center gap-1 px-2 text-[10px]">
              {nowMin >= from && nowMin <= currentEnd ? (
                <span className={cn('grid h-2.5 w-2.5 grid-cols-3 gap-px', !reduced && 'pixel-twinkle')} aria-hidden data-mark={reduced ? 'still' : 'twinkle'}>
                  {Array.from({ length: 9 }, (_, index) => <span key={index} className="rounded-[1px] bg-sky-800" />)}
                </span>
              ) : null}
              <span className="@max-[420px]:sr-only">{who}</span>
            </span>
          ) : null}
        </button>
        <button type="button" role="slider" aria-label={`Start ${clock(from)}`} aria-valuenow={from} className="absolute top-1 h-8 w-2 rounded bg-sky-600" style={{ left: `${((from - fromBound) / span) * 100}%` }} onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          move(from + (event.key === 'ArrowRight' ? step : -step), currentEnd);
        }} />
        <button type="button" role="slider" aria-label={`End ${clock(currentEnd)}`} aria-valuenow={currentEnd} className="absolute top-1 h-8 w-2 rounded bg-sky-600" style={{ left: `calc(${((currentEnd - fromBound) / span) * 100}% - 8px)` }} onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          move(from, currentEnd + (event.key === 'ArrowRight' ? step : -step));
        }} />
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-300">{label ?? `${clock(from)} – ${clock(currentEnd)} · ${Math.round((currentEnd - from) / 60)}h`}</p>
      {children}
    </section>
  );
}

export default RunWindow;
