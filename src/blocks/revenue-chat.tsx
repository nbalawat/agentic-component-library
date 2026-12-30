import { PointerEvent, useEffect, useRef, useState } from 'react';
import { ChatComposer } from '../components/library/chat-composer';
import { EmptyState } from '../components/library/empty-state';
import { ModelUsage } from '../components/library/model-usage';
import { Skeleton } from '../components/library/skeleton';
import { StatCard } from '../components/library/stat-card';
import { TrendChart } from '../components/library/trend-chart';
import { cn } from '../lib/cn';
import { usePrefersReducedMotion } from '../lib/motion';

export type RevenueFocus = { chart: string; from: number; to: number; label: string; detail: string };

export type RevenueAnswer = {
  role: 'assistant';
  text: string;
  kpis?: { label: string; value: string; change?: string }[];
  chart?: { kind: 'trend' | 'split' | 'forecast'; labels?: string[]; current?: number[]; previous?: number[]; groups?: { name: string; parts: { name: string; value: number }[] }[] };
  caption?: string;
};

export type ChatTurn =
  | { role: 'user'; text: string; quote?: string }
  | RevenueAnswer;

export type RevenueChatProps = {
  turns: ChatTurn[];
  loading?: boolean;
  empty?: boolean;
  starters?: string[];
  onAsk?: (question: string, focus?: RevenueFocus) => void | Promise<void>;
  className?: string;
};

function Words({ text, reduced }: { text: string; reduced: boolean }) {
  const words = text.split(/(\s+)/);
  const [count, setCount] = useState(reduced ? words.length : 1);
  useEffect(() => {
    if (reduced) {
      setCount(words.length);
      return;
    }
    setCount(1);
    const timer = window.setInterval(() => {
      setCount((value) => {
        if (value >= words.length) {
          window.clearInterval(timer);
          return value;
        }
        return value + 1;
      });
    }, 40);
    return () => window.clearInterval(timer);
  }, [reduced, text, words.length]);
  const done = count >= words.length;
  return (
    <p aria-busy={!done} data-words={done ? 'settled' : 'in'}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.slice(0, count).map((word, index) => <span key={`${word}-${index}`} className={reduced ? undefined : 'word-in'}>{word}</span>)}
        {!done && !reduced ? <span className="ml-0.5 inline-block h-4 w-px bg-slate-900 align-middle" data-caret="true" /> : null}
      </span>
    </p>
  );
}

function pointFromEvent(event: PointerEvent<HTMLDivElement>, count: number) {
  const box = event.currentTarget.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / Math.max(1, box.width)));
  return Math.round(ratio * Math.max(0, count - 1));
}

export function RevenueChat({ turns, loading, empty, starters = [], onAsk, className }: RevenueChatProps) {
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState<{ caption: string; from: number; to: number; labels: string[]; current: number[] } | null>(null);
  const [drag, setDrag] = useState<{ caption: string; from: number; labels: string[]; current: number[] } | null>(null);
  const [highlight, setHighlight] = useState(0);
  const [copied, setCopied] = useState('');
  const [bar, setBar] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [turns.length, busy, pick]);

  const ask = async (question: string, focus?: RevenueFocus) => {
    if (!question.trim()) return;
    setBusy(true);
    if (focus) await onAsk?.(question.trim(), focus);
    else await onAsk?.(question.trim());
    setBusy(false);
    setPick(null);
    setDrag(null);
  };

  const openPick = (caption: string, from: number, to: number, labels: string[], current: number[]) => {
    const start = Math.min(from, to);
    const end = Math.max(from, to);
    setPick({ caption, from: start, to: end, labels, current });
  };

  return (
    <section
      aria-label="Revenue chat"
      className={cn('mx-auto flex h-[720px] max-w-[760px] flex-col', className)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || (!pick && !drag)) return;
        setPick(null);
        setDrag(null);
        setBar(null);
      }}
    >
      <div ref={scroller} className="min-h-0 flex-1 space-y-3 overflow-auto p-3 pb-6">
        {loading ? <Skeleton /> : null}
        {empty && !turns.length ? (
          <EmptyState
            title="Ask about revenue"
            description="Start with one of these questions."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {starters.map((starter) => (
                  <button key={starter} type="button" className="rounded-full border px-3 py-1 text-sm" onClick={() => ask(starter)}>{starter}</button>
                ))}
              </div>
            }
          />
        ) : null}
        {turns.map((turn, index) => (
          <article key={index} className={cn('rounded-xl border bg-white p-3 dark:border-slate-700 dark:bg-slate-900', !reduced && 'transition-opacity')} aria-busy={busy && index === turns.length - 1}>
            {turn.role === 'user' ? (
              <>
                {turn.quote ? <p className="text-xs text-slate-500">{turn.quote}</p> : null}
                <p>{turn.text}</p>
              </>
            ) : (
              <>
                <Words text={turn.text} reduced={reduced} />
                <button
                  type="button"
                  className="mt-1 text-xs text-slate-500"
                  onClick={() => {
                    void navigator.clipboard?.writeText(turn.text);
                    setCopied(`Copied: ${turn.text.slice(0, 40)}`);
                  }}
                >
                  {copied.startsWith('Copied:') && copied.includes(turn.text.slice(0, 40)) ? 'Copied' : 'Copy'}
                </button>
                {turn.kpis?.length ? (
                  <div className={cn('mt-2 grid gap-2 sm:grid-cols-3', !reduced && 'card-rise')} data-rise={reduced ? 'still' : 'in'}>
                    {turn.kpis.map((kpi) => {
                      const raw = Number(String(kpi.value).replace(/[$,]/g, ''));
                      const shown = Number.isFinite(raw) && Math.abs(raw) >= 1_000_000
                        ? `${raw < 0 ? '-' : ''}$${(Math.abs(raw) / (Math.abs(raw) >= 1_000_000_000 ? 1_000_000_000 : 1_000_000)).toFixed(2)}${Math.abs(raw) >= 1_000_000_000 ? 'B' : 'M'}`
                        : kpi.value;
                      return <StatCard key={kpi.label} label={kpi.label} value={shown} footer={kpi.change} />;
                    })}
                  </div>
                ) : null}
                {turn.chart?.kind === 'split' ? (
                  <div className="mt-2">
                    <ModelUsage
                      title={turn.caption ?? 'Split'}
                      companies={(turn.chart.groups ?? []).map((group) => ({ name: group.name, models: group.parts }))}
                      picked={bar}
                      onPick={(name) => {
                        const part = (turn.chart?.groups ?? []).flatMap((group) => group.parts).find((item) => item.name === name);
                        setBar(name);
                        openPick(turn.caption ?? 'Split', 0, 0, [name], [part?.value ?? 0]);
                      }}
                    />
                    <p className="mt-1 text-xs text-slate-500">Tap a bar to ask about it, or focus a bar and press Enter.</p>
                  </div>
                ) : turn.chart ? (
                  <div className="relative mt-2">
                    {turn.chart.kind === 'forecast' ? <p className="mb-1 text-xs text-slate-500">Forecast</p> : null}
                    <div
                      tabIndex={0}
                      role="group"
                      aria-label={turn.caption ?? 'Trend'}
                      className="touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                      onKeyDown={(event) => {
                        const labels = turn.chart?.labels ?? [];
                        const current = turn.chart?.current ?? [];
                        const count = labels.length || current.length;
                        if (event.key === 'Enter' && !pick && !drag) {
                          event.preventDefault();
                          setDrag({ caption: turn.caption ?? 'Trend', from: highlight, labels, current });
                        } else if (drag && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
                          event.preventDefault();
                          setHighlight((value) => Math.min(count - 1, Math.max(0, value + (event.key === 'ArrowRight' ? 1 : -1))));
                        } else if (event.key === 'Enter' && drag) {
                          event.preventDefault();
                          openPick(drag.caption, drag.from, highlight, drag.labels, drag.current);
                          setDrag(null);
                        } else if (event.key === 'Escape') {
                          setDrag(null);
                          setPick(null);
                        }
                      }}
                      onPointerDown={(event) => {
                        const labels = turn.chart?.labels ?? [];
                        const current = turn.chart?.current ?? [];
                        const from = pointFromEvent(event, labels.length || current.length);
                        setDrag({ caption: turn.caption ?? 'Trend', from, labels, current });
                        setHighlight(from);
                      }}
                      onPointerMove={(event) => {
                        if (!drag) return;
                        setHighlight(pointFromEvent(event, drag.labels.length || drag.current.length));
                      }}
                      onPointerUp={(event) => {
                        if (!drag) return;
                        const to = pointFromEvent(event, drag.labels.length || drag.current.length);
                        openPick(drag.caption, drag.from, to, drag.labels, drag.current);
                        setDrag(null);
                      }}
                    >
                      <TrendChart
                        label={turn.caption ?? 'Trend'}
                        labels={turn.chart.labels}
                        series={[{ name: 'Current', values: turn.chart.current ?? [] }, { name: 'Previous', values: turn.chart.previous ?? [] }]}
                        keyboard={false}
                      />
                    </div>
                    {drag || pick ? (
                      <div
                        className="pointer-events-none absolute inset-x-3 top-8 h-[160px] bg-sky-200/40"
                        style={{
                          left: `${(Math.min(drag?.from ?? pick?.from ?? 0, highlight) / Math.max(1, (turn.chart.labels?.length ?? 1) - 1)) * 100}%`,
                          width: `${(Math.abs((drag ? highlight : pick?.to ?? 0) - (drag?.from ?? pick?.from ?? 0)) / Math.max(1, (turn.chart.labels?.length ?? 1) - 1)) * 100}%`,
                        }}
                      />
                    ) : null}
                    <p className="mt-1 text-xs text-slate-500">Drag across the line, or use the keyboard: Enter starts a pick, arrows stretch it, Enter asks.</p>
                    <button
                      type="button"
                      className="mt-2 text-sm text-sky-700"
                      onClick={() => openPick(turn.caption ?? 'this chart', 0, Math.max(0, (turn.chart?.labels?.length ?? 1) - 1), turn.chart?.labels ?? [], turn.chart?.current ?? [])}
                      onKeyDown={(event) => {
                        const count = turn.chart?.labels?.length ?? 0;
                        if (event.key === 'Enter' && !pick) {
                          event.preventDefault();
                          setDrag({ caption: turn.caption ?? 'Trend', from: highlight, labels: turn.chart?.labels ?? [], current: turn.chart?.current ?? [] });
                        } else if (drag && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
                          event.preventDefault();
                          setHighlight((value) => Math.min(count - 1, Math.max(0, value + (event.key === 'ArrowRight' ? 1 : -1))));
                        } else if (event.key === 'Enter' && drag) {
                          event.preventDefault();
                          openPick(drag.caption, drag.from, highlight, drag.labels, drag.current);
                          setDrag(null);
                        } else if (event.key === 'Escape') {
                          setDrag(null);
                          setPick(null);
                        }
                      }}
                    >
                      Ask about {turn.caption ?? 'this chart'}
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </article>
        ))}
        {pick ? (
          <form
            className="rounded-xl border bg-white p-3"
            onSubmit={(event) => {
              event.preventDefault();
              const field = event.currentTarget.elements.namedItem('pick') as HTMLInputElement;
              const label = `${pick.labels[pick.from] ?? pick.from} – ${pick.labels[pick.to] ?? pick.to}`;
              const detail = `${pick.current[pick.from] ?? 0} to ${pick.current[pick.to] ?? 0}`;
              void ask(field.value, { chart: pick.caption, from: pick.from, to: pick.to, label, detail });
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setPick(null);
                setBar(null);
              }
            }}
          >
            <label className="block text-sm">
              Ask about {pick.labels[pick.from] ?? pick.caption} – {pick.labels[pick.to] ?? ''}
              <input
                name="pick"
                aria-label={`Ask about ${pick.caption}`}
                className="mt-1 h-9 w-full rounded-md border px-2"
                defaultValue={`What happened from ${pick.labels[pick.from] ?? 'the start'} to ${pick.labels[pick.to] ?? 'the end'}?`}
              />
            </label>
            <button type="submit" className="mt-2 rounded-md bg-slate-900 px-3 py-1 text-sm text-white">Ask</button>
          </form>
        ) : null}
        {busy ? (
          <p className="flex items-center gap-2 text-sm text-slate-500" data-busy="reading">
            <span className={cn('grid h-3 w-3 grid-cols-3 gap-px', !reduced && 'pixel-twinkle')} aria-hidden data-mark={reduced ? 'still' : 'twinkle'}>
              {Array.from({ length: 9 }, (_, index) => <span key={index} className="rounded-[1px] bg-slate-700" />)}
            </span>
            Reading Stripe and HubSpot…
          </p>
        ) : null}
        <p className="sr-only" aria-live="polite">{busy ? 'Working on an answer' : copied}</p>
      </div>
      <div className="shrink-0 border-t bg-white p-2 dark:border-slate-700 dark:bg-slate-950">
        <ChatComposer onSend={(text) => { void ask(text); }} />
      </div>
    </section>
  );
}
