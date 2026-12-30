import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../components/library/avatar';
import { Card } from '../components/library/card';
import { EmptyState } from '../components/library/empty-state';
import { usePrefersReducedMotion } from '../lib/motion';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { inertProps } from './shared';

export type Testimonial = {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  avatar?: string;
  rating?: number;
  verified?: boolean;
};

export type TestimonialWallProps = {
  items: Testimonial[];
  columns?: 1 | 2 | 3;
  speed?: number;
  pauseOnHover?: boolean;
  label?: string;
  className?: string;
};

function QuoteCard({ item, hidden, dimmed, onFocus, onBlur, onHover }: { item: Testimonial; hidden?: boolean; dimmed?: boolean; onFocus?: () => void; onBlur?: () => void; onHover?: (hot: boolean) => void }) {
  return (
    <Card className={cn('p-4 transition hover:-translate-y-0.5 hover:shadow-md', dimmed && 'opacity-60')} aria-hidden={hidden || undefined} {...inertProps(Boolean(hidden))} onMouseEnter={() => onHover?.(true)} onMouseLeave={() => onHover?.(false)}>
      <figure tabIndex={hidden ? -1 : 0} onFocus={onFocus} onBlur={onBlur}>
        <blockquote className="text-sm">{item.quote}</blockquote>
        <figcaption className="mt-3 flex items-center gap-2">
          <Avatar name={item.name} src={item.avatar} size={28} />
          <span>
            <span className="block text-sm font-medium">{item.name}{item.verified ? <span className="ml-1 text-xs text-slate-500">Verified customer</span> : null}</span>
            <span className="block text-xs text-slate-500">{[item.role, item.company].filter(Boolean).join(', ')}</span>
            {item.rating ? <span className="block text-xs" role="img" aria-label={`Rated ${item.rating} out of 5`}>{'★'.repeat(item.rating)}</span> : null}
          </span>
        </figcaption>
      </figure>
    </Card>
  );
}

function WallColumn({
  items,
  speed,
  reverse,
  pauseOnHover,
}: {
  items: Testimonial[];
  speed: number;
  reverse: boolean;
  pauseOnHover: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(reverse ? 40 : 0);
  const velocity = useRef(reverse ? -speed : speed);
  const target = useRef(reverse ? -speed : speed);
  const hover = useRef(false);
  const drag = useRef<{ y: number; start: number } | null>(null);
  const hold = useRef<number | null>(null);
  const flung = useRef(0);
  const [paused, setPaused] = useState(false);
  const [hot, setHot] = useState<string | null>(null);

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    let frame = 0;
    let last = performance.now();
    let visible = true;
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    });
    observer?.observe(node);
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const height = node.scrollHeight / 2 || 1;
      if (visible && !drag.current) {
        if (Math.abs(flung.current) > 4) {
          offset.current += flung.current * dt;
          flung.current *= 0.92;
        } else {
          flung.current = 0;
          velocity.current += (target.current - velocity.current) * Math.min(1, dt * 6);
          offset.current += velocity.current * dt;
        }
      }
      offset.current = ((offset.current % height) + height) % height;
      node.style.transform = `translateY(${-offset.current}px)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  const setStop = (stop: boolean) => {
    hover.current = stop;
    setPaused(stop);
    target.current = stop ? 0 : reverse ? -speed : speed;
  };

  return (
    <div
      data-paused={paused ? 'true' : 'false'}
      data-speed={speed}
      className="relative h-[var(--ui-twc-height,420px)] touch-pan-y overflow-hidden"
      style={{ maskImage: 'linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)' }}
      onMouseEnter={() => {
        if (pauseOnHover) setStop(true);
      }}
      onMouseLeave={() => setStop(false)}
      onPointerDown={(event) => {
        drag.current = { y: event.clientY, start: offset.current };
        (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
        target.current = 0;
        hold.current = window.setTimeout(() => setStop(true), 280);
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        offset.current = drag.current.start - (event.clientY - drag.current.y);
      }}
      onPointerUp={(event) => {
        if (hold.current) window.clearTimeout(hold.current);
        hold.current = null;
        if (!drag.current) return;
        flung.current = (drag.current.start - offset.current) === 0 ? 0 : (event.clientY ? (drag.current.y - event.clientY) * 4 : 0);
        drag.current = null;
        target.current = hover.current ? 0 : reverse ? -speed : speed;
      }}
    >
      <div ref={track} className={cn('space-y-3 will-change-transform', paused && 'opacity-100')} >
        {items.map((item) => (
          <QuoteCard
            key={item.name + item.quote}
            item={item}
            dimmed={Boolean(hot && hot !== item.name + item.quote)}
            onFocus={() => {
              setStop(true);
              setHot(item.name + item.quote);
            }}
            onBlur={() => {
              setStop(false);
              setHot(null);
            }}
            onHover={(over) => setHot(over ? item.name + item.quote : null)}
          />
        ))}
        {items.map((item) => <QuoteCard key={`${item.name}-copy`} item={item} hidden />)}
      </div>
    </div>
  );
}

export function TestimonialWall({ items, columns = 3, speed = 28, pauseOnHover = true, label = 'What customers say', className }: TestimonialWallProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, width } = useContainerWidth<HTMLElement>();
  if (!items.length) return <EmptyState title="No quotes yet" />;
  const fitted = width === 0 ? columns : width < 480 ? 1 : width < 740 ? Math.min(2, columns) : columns;
  const count = Math.min(fitted, items.length);
  const cols = Array.from({ length: count }, (_, index) => items.filter((_, itemIndex) => itemIndex % count === index));

  return (
    <section
      ref={ref}
      aria-label={label}
      data-reduced-motion={reduced ? 'true' : 'false'}
      data-columns={count}
      className={cn('grid gap-3 dark:text-slate-100', count === 1 ? 'grid-cols-1' : count === 2 ? 'grid-cols-2' : 'grid-cols-3', className)}
    >
      {cols.map((col, index) =>
        reduced ? (
          <div key={index} className="space-y-3">
            {col.map((item) => <QuoteCard key={item.name + item.quote} item={item} />)}
          </div>
        ) : (
          <WallColumn key={index} items={col} speed={speed * (index % 2 === 0 ? 1 : 0.85)} reverse={index % 2 === 1} pauseOnHover={pauseOnHover} />
        ),
      )}
    </section>
  );
}
