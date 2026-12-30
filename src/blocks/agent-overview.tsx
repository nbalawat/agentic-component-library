import { type AgentTimeSplitProps, AgentTimeSplit } from '../components/library/agent-time-split';
import { type LatencyRangeProps, LatencyRange } from '../components/library/latency-range';
import { type RunTransitProps, RunTransit } from '../components/library/run-transit';
import { type RunWindowProps, RunWindow } from '../components/library/run-window';
import { type TokenBudgetProps, TokenBudget } from '../components/library/token-budget';
import { type ToolActivityProps, ToolActivity } from '../components/library/tool-activity';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../lib/cn';

export type AgentOverviewProps = {
  title?: string;
  subtitle?: string;
  activity?: ToolActivityProps;
  timeSplit?: AgentTimeSplitProps;
  budget?: TokenBudgetProps;
  latency?: LatencyRangeProps;
  transit?: RunTransitProps;
  window?: RunWindowProps;
  className?: string;
};

export function AgentOverview({ title, subtitle, activity, timeSplit, budget, latency, transit, window, className }: AgentOverviewProps) {
  const root = useRef<HTMLElement>(null);
  const [wide, setWide] = useState(true);
  const [opened, setOpened] = useState<string | null>(null);
  const openCard = (name: string, action?: () => void) => () => {
    setOpened(name);
    action?.();
  };
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const measure = () => setWide(node.getBoundingClientRect().width >= 720);
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(node);
    return () => observer?.disconnect();
  }, []);
  return (
    <section ref={root} aria-label={title ?? 'Agent overview'} className={cn('space-y-3 dark:text-slate-100', className)}>
      {title ? <h2 className="text-lg font-semibold">{title}</h2> : null}
      {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
      <div data-columns={wide ? 2 : 1} className={cn('grid items-stretch gap-3', wide ? 'grid-cols-2' : 'grid-cols-1')}>
        {activity ? <ToolActivity {...activity} onAction={openCard('Tool Activity', activity.onAction)} /> : null}
        {timeSplit ? <AgentTimeSplit {...timeSplit} onAction={openCard('Agent Time Split', timeSplit.onAction)} /> : null}
        {budget ? <TokenBudget {...budget} onAction={openCard('Token Budget', budget.onAction)} /> : null}
        {latency ? <LatencyRange {...latency} onAction={openCard('Latency Range', latency.onAction)} /> : null}
        {transit ? <RunTransit {...transit} onAction={openCard('Run Transit', transit.onAction)} /> : null}
        {window ? <RunWindow {...window} onAction={openCard('Run Window', window.onAction)} /> : null}
      </div>
      {opened ? <p role="status">Opened {opened}</p> : null}
    </section>
  );
}
