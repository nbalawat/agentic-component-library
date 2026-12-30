import { useEffect, useRef, useState } from 'react';
import { AgentSteering } from '../components/agents/agent-steering';
import { ChatComposer } from '../components/library/chat-composer';
import { CollaborationStream } from '../components/library/collaboration-stream';
import { ContextWindow } from '../components/library/context-window';
import { cn } from '../lib/cn';

export type SessionStep = {
  id: string;
  title: string;
  agent?: string;
  status?: 'done' | 'active' | 'pending';
  duration?: number;
  startedAt?: number;
};

export type LiveSessionProps = {
  agents: { id: string; name: string; model?: string; avatar?: string }[];
  messages: { id: string; from: string; to?: string; kind?: string; text: string; at?: number }[];
  task: string;
  steps: SessionStep[];
  status?: 'running' | 'paused' | 'done';
  startedAt?: number;
  context?: { parts: unknown[]; limit: number; model?: string };
  live?: boolean;
  logos?: Record<string, unknown>;
  focusAgent?: string | null;
  onFocusAgentChange?: (id: string | null) => void;
  onSend?: (message: { text: string; to: string; replyTo?: string }) => void;
  onPause?: () => void;
  onResume?: () => void;
  maxHeight?: number;
  className?: string;
};

export function LiveSession({
  agents,
  messages,
  task,
  steps,
  status = 'running',
  context,
  live,
  logos,
  startedAt,
  focusAgent,
  onFocusAgentChange,
  onSend,
  onPause,
  onResume,
  maxHeight = 560,
  className,
}: LiveSessionProps) {
  const [inner, setInner] = useState<string | null>(null);
  const [plan, setPlan] = useState(status);
  useEffect(() => {
    setPlan(status);
  }, [status]);
  const focus = focusAgent !== undefined ? focusAgent : inner;
  const setFocus = (id: string | null) => {
    if (focusAgent === undefined) setInner(id);
    onFocusAgentChange?.(id);
  };
  const visibleSteps = focus ? steps.filter((step) => step.agent === focus) : steps;
  const tabs = [{ id: '', name: 'Everyone' }, ...agents];
  const tabIndex = Math.max(0, tabs.findIndex((tab) => (tab.id || null) === focus));
  const root = useRef<HTMLElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(true);
  const [sideHeight, setSideHeight] = useState(maxHeight);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const measure = () => {
      setWide(node.getBoundingClientRect().width >= 860);
      if (side.current) setSideHeight(Math.max(240, Math.round(side.current.getBoundingClientRect().height)));
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(node);
    if (side.current) observer?.observe(side.current);
    return () => observer?.disconnect();
  }, [maxHeight]);

  return (
    <section ref={root} aria-label={task} className={cn('grid gap-4 dark:text-slate-100', wide && 'grid-cols-[1fr_280px]', className)} onKeyDown={(event) => {
      if (event.key === 'Escape') setFocus(null);
    }}>
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Agents"
          className="flex flex-wrap gap-1"
          onKeyDown={(event) => {
            if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
            event.preventDefault();
            const next =
              event.key === 'Home' ? 0
                : event.key === 'End' ? tabs.length - 1
                  : event.key === 'ArrowRight' ? (tabIndex + 1) % tabs.length
                    : (tabIndex - 1 + tabs.length) % tabs.length;
            setFocus(tabs[next].id || null);
          }}
        >
          {tabs.map((tab, index) => {
            const selected = (tab.id || null) === focus;
            return (
              <button
                key={tab.id || 'everyone'}
                type="button"
                role="tab"
                id={`session-tab-${tab.id || 'everyone'}`}
                aria-selected={selected}
                aria-controls="session-panel"
                tabIndex={index === tabIndex ? 0 : -1}
                className={cn('rounded-full border px-3 py-1 text-sm', selected && 'bg-slate-900 text-white')}
                onClick={() => setFocus(tab.id ? (focus === tab.id ? null : tab.id) : null)}
              >
                {tab.name}
              </button>
            );
          })}
        </div>
        <div id="session-panel" role="tabpanel" aria-labelledby={`session-tab-${focus || 'everyone'}`} className="space-y-3">
          <CollaborationStream agents={agents} messages={messages} focusAgent={focus} live={live} maxHeight={wide ? sideHeight : maxHeight} logos={logos} />
          <ChatComposer
            mentions={agents}
            onSend={(text) => {
              const named = agents.filter((agent) => text.includes(`@${agent.name}`)).map((agent) => agent.id);
              onSend?.({ text, to: named.length ? named.join(',') : (focus ?? 'everyone') });
            }}
          />
        </div>
      </div>
      <div ref={side} className="min-w-0 space-y-3 overflow-hidden">
        <AgentSteering
          title="Plan"
          className="max-w-none"
          steps={visibleSteps.map((step) => ({ id: step.id, title: step.title, status: step.status, duration: step.duration }))}
          queue={[]}
          status={plan}
          agent={startedAt ? `Running since ${new Date(startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : undefined}
          onQueue={(text) => onSend?.({ text, to: focus ?? 'everyone' })}
          onPause={() => { setPlan('paused'); onPause?.(); }}
          onResume={() => { setPlan('running'); onResume?.(); }}
        />
        {context ? <ContextWindow parts={context.parts} limit={context.limit} model={context.model} /> : null}
      </div>
    </section>
  );
}
