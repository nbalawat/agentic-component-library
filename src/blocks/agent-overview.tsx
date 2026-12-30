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
      <div className={cn('grid items-stretch gap-3', wide ? 'grid-cols-2' : 'grid-cols-1')}>
        {activity ? <ToolActivity {...activity} /> : null}
        {timeSplit ? <AgentTimeSplit {...timeSplit} /> : null}
        {budget ? <TokenBudget {...budget} /> : null}
        {latency ? <LatencyRange {...latency} /> : null}
        {transit ? <RunTransit {...transit} /> : null}
        {window ? <RunWindow {...window} /> : null}
      </div>
    </section>
  );
}
