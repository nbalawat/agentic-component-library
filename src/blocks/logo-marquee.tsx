import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../lib/motion';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { inertProps } from './shared';

export type MarqueeLogo = { name: string; svg?: ReactNode; src?: string; color?: string; href?: string; scale?: number };

export type LogoMarqueeProps = {
  logos: MarqueeLogo[];
  speed?: number;
  direction?: 'left' | 'right';
  rows?: 1 | 2;
  gap?: number;
  pauseOnHover?: boolean;
  grayscale?: boolean;
  labels?: 'none' | 'below' | 'beside';
  label?: string;
  className?: string;
};

function LogoItem({ logo, labels, grayscale, hidden }: { logo: MarqueeLogo; labels: LogoMarqueeProps['labels']; grayscale?: boolean; hidden?: boolean }) {
  const body = (
    <span
      className={cn('inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[color:var(--logo-color)]', labels === 'below' && 'flex-col', grayscale && 'grayscale hover:grayscale-0')}
      style={{ ['--logo-color' as string]: logo.color ?? '#0f172a', transform: logo.scale ? `scale(${logo.scale})` : undefined }}
    >
      {logo.svg ? <span className="h-6" aria-hidden>{logo.svg}</span> : logo.src ? <img src={logo.src} alt="" className="h-6" /> : <span className="grid h-8 w-8 place-items-center rounded bg-white text-xs font-semibold text-slate-700 shadow-sm">{logo.name.slice(0, 1)}</span>}
      {labels !== 'none' ? <span>{logo.name}</span> : <span className="sr-only">{logo.name}</span>}
    </span>
  );
  if (logo.href && !hidden) return <a href={logo.href}>{body}</a>;
  return body;
}

function MarqueeRow({
  row,
  speed,
  reverse,
  gap,
  pauseOnHover,
  grayscale,
  labels,
  registerPause,
}: {
  row: MarqueeLogo[];
  speed: number;
  reverse: boolean;
  gap: number;
  pauseOnHover: boolean;
  grayscale?: boolean;
  labels: LogoMarqueeProps['labels'];
  registerPause: MutableRefObject<Array<(paused: boolean) => void>>;
}) {
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const velocity = useRef(reverse ? speed : -speed);
  const target = useRef(reverse ? speed : -speed);
  const hover = useRef(false);
  const drag = useRef<{ x: number; start: number } | null>(null);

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
      const width = node.scrollWidth / 2 || 1;
      if (visible && !drag.current) {
        velocity.current += (target.current - velocity.current) * Math.min(1, dt * 6);
        offset.current += velocity.current * dt;
      }
      offset.current = ((offset.current % width) + width) % width;
      node.style.transform = `translateX(${-offset.current}px)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  const setPaused = (paused: boolean) => {
    hover.current = paused;
    target.current = paused ? 0 : reverse ? speed : -speed;
  };

  useEffect(() => {
    registerPause.current.push(setPaused);
    return () => {
      registerPause.current = registerPause.current.filter((item) => item !== setPaused);
    };
  }, [registerPause, reverse, speed]);

  return (
    <div
      className="touch-pan-y overflow-hidden"
      data-row="true"
      data-speed={speed}
      data-direction={reverse ? 'right' : 'left'}
      data-gap={gap}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
      onPointerDown={(event) => {
        drag.current = { x: event.clientX, start: offset.current };
        (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
        target.current = 0;
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        offset.current = drag.current.start - (event.clientX - drag.current.x);
      }}
      onPointerUp={() => {
        if (!drag.current) return;
        drag.current = null;
        target.current = hover.current ? 0 : reverse ? speed : -speed;
      }}
    >
      <div ref={track} className="flex min-w-max shrink-0 items-center whitespace-nowrap will-change-transform" style={{ gap }}>
        {row.map((logo) => <LogoItem key={logo.name} logo={logo} labels={labels} grayscale={grayscale} />)}
        {row.map((logo) => (
          <span key={`${logo.name}-copy`} aria-hidden className="pointer-events-none" {...inertProps(true)}>
            <LogoItem logo={logo} labels={labels} grayscale={grayscale} hidden />
          </span>
        ))}
      </div>
    </div>
  );
}

export function LogoMarquee({
  logos,
  speed = 40,
  direction = 'left',
  rows = 1,
  gap = 56,
  pauseOnHover = true,
  grayscale = true,
  labels = 'none',
  label = 'Logos of companies using the product',
  className,
}: LogoMarqueeProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, width } = useContainerWidth<HTMLElement>();
  const fittedGap = width > 0 && width < 480 ? Math.round(gap * 0.6) : gap;
  const pausers = useRef<Array<(paused: boolean) => void>>([]);
  const [paused, setPaused] = useState(false);
  if (!logos.length) return null;
  const rowSets = rows === 2 ? [logos.filter((_, index) => index % 2 === 0), logos.filter((_, index) => index % 2 === 1)] : [logos];
  const pauseStrip = (next: boolean) => {
    if (next && !pauseOnHover) return;
    setPaused(next);
    pausers.current.forEach((pause) => pause(next));
  };

  return (
    <section
      ref={ref}
      aria-label={label}
      data-reduced-motion={reduced ? 'true' : 'false'}
      data-paused={paused ? 'true' : 'false'}
      data-direction={direction}
      data-speed={speed}
      data-gap={fittedGap}
      data-rows={rows}
      className={cn('relative space-y-4 overflow-hidden py-4 dark:text-slate-100', className)}
      style={{ maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)' }}
      onMouseEnter={() => pauseStrip(true)}
      onMouseLeave={() => pauseStrip(false)}
      onFocusCapture={(event) => {
        pauseStrip(true);
        const target = event.target as HTMLElement;
        if (typeof target.scrollIntoView === 'function') target.scrollIntoView({ inline: 'nearest', block: 'nearest' });
      }}
    >
      {rowSets.map((row, rowIndex) =>
        reduced ? (
          <div key={rowIndex} className="flex flex-wrap items-center justify-center" style={{ gap: fittedGap }}>
            {row.map((logo) => <LogoItem key={logo.name} logo={logo} labels={labels} grayscale={grayscale} />)}
          </div>
        ) : (
          <MarqueeRow
            key={rowIndex}
            row={row}
            speed={speed}
            reverse={(direction === 'left') !== (rowIndex === 0)}
            gap={fittedGap}
            pauseOnHover={pauseOnHover}
            grayscale={grayscale}
            labels={labels}
            registerPause={pausers}
          />
        ),
      )}
    </section>
  );
}
