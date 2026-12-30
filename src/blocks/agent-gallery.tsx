import { useState } from 'react';
import { Button } from '../components/library/button';
import { Card } from '../components/library/card';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { usePrefersReducedMotion } from '../lib/motion';

export type GalleryItem = {
  id: string;
  name: string;
  description: string;
  colors: [string, string];
  trigger?: string;
  owner?: string;
  initials?: string;
  stats?: { runs?: number; success?: string; saved?: string; escalated?: number };
  steps?: string[];
  skills?: string[];
  guardrail?: string;
  context?: { author: string; text: string; when?: string }[];
};

export type AgentGalleryProps = {
  title?: string;
  subtitle?: string;
  items: GalleryItem[];
  defaultIndex?: number;
  index?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
};

const TABS = ['Runs', 'Tools', 'Context', 'Settings'] as const;

export function AgentGallery({ title, subtitle, items, defaultIndex, index: indexProp, onIndexChange, className }: AgentGalleryProps) {
  const start = defaultIndex ?? Math.floor(items.length / 2);
  const [inner, setInner] = useState(Math.min(Math.max(0, start), Math.max(0, items.length - 1)));
  const index = indexProp ?? inner;
  const [tab, setTab] = useState<(typeof TABS)[number]>('Context');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [added, setAdded] = useState<Record<string, { author: string; text: string; when?: string }[]>>({});
  const [created, setCreated] = useState(false);
  const reduced = usePrefersReducedMotion();
  const { ref, width } = useContainerWidth<HTMLElement>();
  const narrow = width > 0 && width < 760;
  const current = items[index];

  const open = (next: number) => {
    const clamped = Math.min(items.length - 1, Math.max(0, next));
    if (indexProp === undefined) setInner(clamped);
    onIndexChange?.(clamped);
    setTab('Context');
  };

  if (!items.length) {
    return (
      <section aria-label={title ?? 'Agent gallery'} className={cn('rounded-xl border border-dashed p-8 text-center', className)}>
        <p>No agents to show yet.</p>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label={title ?? 'Agent gallery'}
      tabIndex={0}
      data-narrow={narrow ? 'true' : 'false'}
      className={cn('@container space-y-3 outline-none focus-visible:ring-2 focus-visible:ring-accent', className)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') open(index + 1);
        if (event.key === 'ArrowLeft') open(index - 1);
      }}
    >
      {title ? <h2 className="text-lg font-semibold">{title}</h2> : null}
      {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
      <div className="flex min-h-[360px] items-stretch gap-2 overflow-hidden @max-[760px]:min-h-[420px]">
        {items.map((item, itemIndex) => {
          const selected = itemIndex === index;
          if (narrow && !selected && Math.abs(itemIndex - index) > 1) return null;
          return selected ? (
            <div
              key={item.id}
              aria-current="true"
              className={cn('rounded-2xl p-3 text-left text-white', narrow ? 'min-w-0 flex-1' : 'min-w-[280px] flex-[4]', !reduced && 'transition-all duration-300')}
              style={{ background: `linear-gradient(160deg, ${item.colors[0]}, ${item.colors[1]})` }}
            >
              <Card className={cn('bg-white/95 p-4 text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100', !reduced && 'translate-y-0 transition-transform duration-300')} data-screen={reduced ? 'still' : 'slide'}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1" role="tablist" aria-label={`${item.name} screen`}>
                    {TABS.map((id) => (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={tab === id}
                        className={cn('rounded-md px-2 py-1 text-xs', tab === id ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300')}
                        onClick={() => setTab(id)}
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500">3m ago</span>
                </div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-600">New agent</span>
                  <button type="button" className="text-xs text-sky-700" onClick={() => setCreated(true)}>Create agent</button>
                </div>
                {created ? <p className="mb-2 text-xs text-emerald-700">New agent draft started for {item.name}.</p> : null}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                    {item.trigger ? (
                      <p className="mt-2 text-xs text-slate-500">
                        Triggered by “{item.trigger}”{item.owner ? ` · Owner ${item.owner}` : ''}
                      </p>
                    ) : null}
                  </div>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-xs font-medium dark:bg-slate-800 dark:text-slate-100">{item.initials ?? item.name.slice(0, 2)}</span>
                </div>
                {item.stats ? (
                  <dl className={cn('mt-3 grid gap-2 text-center text-xs', narrow ? 'grid-cols-2' : 'grid-cols-4')}>
                    <div className="rounded-md bg-slate-50 p-2 dark:bg-slate-800"><dt className="text-slate-500 dark:text-slate-300">Runs</dt><dd className="font-semibold dark:text-slate-100">{item.stats.runs ?? '—'}</dd></div>
                    <div className="rounded-md bg-slate-50 p-2 dark:bg-slate-800"><dt className="text-slate-500 dark:text-slate-300">Success</dt><dd className="truncate font-semibold dark:text-slate-100">{item.stats.success ?? '—'}</dd></div>
                    <div className="rounded-md bg-slate-50 p-2 dark:bg-slate-800"><dt className="text-slate-500 dark:text-slate-300">Time saved</dt><dd className="font-semibold dark:text-slate-100">{item.stats.saved ?? '—'}</dd></div>
                    <div className="rounded-md bg-slate-50 p-2 dark:bg-slate-800"><dt className="text-slate-500 dark:text-slate-300">Escalated</dt><dd className="font-semibold dark:text-slate-100">{item.stats.escalated ?? '—'}</dd></div>
                  </dl>
                ) : null}
                {tab === 'Context' ? (
                  <div className="mt-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Agent context</p>
                    <p className="text-xs text-slate-500">Goals, files and rules the agent uses on every run.</p>
                    <input
                      aria-label="Search context"
                      placeholder="Search context…"
                      className="mt-2 h-8 w-full rounded-md border px-2 text-xs"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    <ol className="mt-2 space-y-2">
                      {[...(item.context ?? item.steps?.map((step) => ({ author: item.owner ?? 'Owner', text: step, when: undefined as string | undefined })) ?? []), ...(added[item.id] ?? [])]
                        .filter((entry) => entry.text.toLowerCase().includes(query.toLowerCase()) || entry.author.toLowerCase().includes(query.toLowerCase()))
                        .map((entry, entryIndex) => (
                        <li key={`${entry.author}-${entryIndex}`} className="flex gap-2 text-sm">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-[10px]">{entry.author.slice(0, 2)}</span>
                          <span>
                            <span className="block text-xs text-slate-500">{entry.author}{entry.when ? ` · ${entry.when}` : ''}</span>
                            {entry.text}
                          </span>
                        </li>
                      ))}
                    </ol>
                    <form
                      className={cn('mt-2 flex gap-2', narrow && 'flex-col')}
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (!draft.trim()) return;
                        setAdded((currentAdded) => ({ ...currentAdded, [item.id]: [...(currentAdded[item.id] ?? []), { author: item.owner ?? 'You', text: draft.trim(), when: 'just now' }] }));
                        setDraft('');
                      }}
                    >
                      <input
                        aria-label="Add context"
                        placeholder={narrow ? 'Add context' : item.guardrail ? `Add context, e.g. “${item.guardrail}”` : 'Add context'}
                        className="h-8 min-w-0 flex-1 rounded-md border px-2 text-xs"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                      />
                      <button type="submit" className="rounded-md bg-slate-900 px-2 text-xs text-white">Add context</button>
                    </form>
                  </div>
                ) : null}
                {tab === 'Runs' && item.steps?.length ? (
                  <ol className="mt-3 space-y-1">
                    {item.steps.map((step, stepIndex) => (
                      <li key={step} className="flex items-center gap-2 text-sm">
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-slate-100 text-[10px]">{stepIndex + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                ) : null}
                {tab === 'Tools' && item.skills?.length ? <p className="mt-3 text-xs text-slate-500">{item.skills.join(' · ')}</p> : null}
                {tab === 'Tools' && !item.skills?.length ? <p className="mt-3 text-sm text-slate-500">No tools connected yet.</p> : null}
                {tab === 'Settings' && item.guardrail ? <p className="mt-3 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-800">{item.guardrail}</p> : null}
                {tab === 'Settings' && !item.guardrail ? <p className="mt-3 text-sm text-slate-500">No extra limit on this agent.</p> : null}
              </Card>
            </div>
          ) : (
            <button
              key={item.id}
              type="button"
              aria-label={`Show ${item.name}`}
              className={cn('w-16 flex-none rounded-2xl p-3 text-left text-white opacity-70 grayscale hover:opacity-100 hover:grayscale-0 focus-visible:opacity-100 focus-visible:grayscale-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', !reduced && 'transition-all')}
              style={{ background: `linear-gradient(160deg, ${item.colors[0]}, ${item.colors[1]})` }}
              onClick={() => open(itemIndex)}
            >
              <span className="block rotate-180 text-xs [writing-mode:vertical-rl]">{item.name}</span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" aria-label="Previous panel" onClick={() => open(index - 1)}>Prev</Button>
        <Button variant="secondary" size="sm" aria-label="Next panel" onClick={() => open(index + 1)}>Next</Button>
        {current ? <p aria-live="polite" className="text-sm text-slate-500">{current.name}: {current.description}</p> : null}
      </div>
    </section>
  );
}
