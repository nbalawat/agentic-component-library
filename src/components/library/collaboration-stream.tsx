import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { asRecords, text } from './chart-data';

export type CollaborationStreamProps = {
  agents?: unknown[];
  messages?: unknown[];
  kind?: string;
  replyTo?: string;
  typing?: boolean;
  attachments?: unknown[];
  details?: unknown;
  task?: string;
  live?: boolean;
  selected?: unknown;
  onSelectedChange?: unknown;
  focusAgent?: unknown;
  onFocusAgentChange?: unknown;
  onSend?: ((...args: any[]) => void);
  placeholder?: string;
  logos?: unknown;
  maxHeight?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function CollaborationStream({ agents, messages, live, focusAgent, onFocusAgentChange, maxHeight = 360, title = 'Conversation', className, children }: CollaborationStreamProps) {
  const people = asRecords(agents).map((agent) => ({ id: text(agent.id, text(agent.name)), name: text(agent.name, text(agent.id, 'Agent')) }));
  const nameOf = (id: string) => people.find((agent) => agent.id === id)?.name ?? (id === 'you' ? 'You' : id);
  const [innerFocus, setInnerFocus] = useState<string | null>(typeof focusAgent === 'string' ? focusAgent : null);
  const focus = typeof focusAgent === 'string' ? focusAgent : innerFocus;
  const tabs = [{ id: '', name: 'Everyone' }, ...people, { id: 'you', name: 'You' }];
  const [tab, setTab] = useState(0);
  const pickFocus = (id: string) => {
    const next = id || null;
    setInnerFocus(next);
    if (typeof onFocusAgentChange === 'function') onFocusAgentChange(next);
  };
  const visible = asRecords(messages).filter((message) => !focus || text(message.from) === focus || text(message.to) === focus);
  const [picked, setPicked] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  return (
    <div className={cn('rounded-xl border bg-white dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-center justify-between border-b px-3 py-2 text-sm">
        <span className="font-medium dark:text-slate-100">{title}</span>
        {live ? <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700">Live</span> : null}
      </div>
      <div
        role="toolbar"
        aria-label="Agents"
        className="flex gap-1 overflow-x-auto border-b px-3 py-2"
        onKeyDown={(event) => {
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
          event.preventDefault();
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : event.key === 'ArrowRight' ? Math.min(tabs.length - 1, tab + 1) : Math.max(0, tab - 1);
          setTab(next);
          pickFocus(tabs[next].id);
          event.currentTarget.querySelectorAll<HTMLElement>('[aria-pressed]')[next]?.focus();
        }}
      >
        {tabs.map((item, index) => (
          <button
            key={item.id || 'everyone'}
            type="button"
            aria-pressed={(focus ?? '') === item.id}
            tabIndex={index === tab ? 0 : -1}
            className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs', (focus ?? '') === item.id ? 'bg-slate-900 text-white' : 'bg-slate-100 dark:bg-slate-800 dark:text-slate-100')}
            onClick={() => { setTab(index); pickFocus(item.id); }}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div role="log" aria-label="Conversation log" aria-live={live ? 'polite' : undefined}>
      <ol
        aria-label="Conversation"
        tabIndex={0}
        className="space-y-2 overflow-auto p-3 outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        style={{ maxHeight }}
        onKeyDown={(event) => {
          if (!visible.length) return;
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            setCursor(event.key === 'Home' ? 0 : event.key === 'End' ? visible.length - 1 : event.key === 'ArrowDown' ? Math.min(visible.length - 1, cursor + 1) : Math.max(0, cursor - 1));
          }
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            const id = text(visible[cursor]?.id, String(cursor));
            setPicked(picked === id ? null : id);
          }
          if (event.key === 'Escape') setPicked(null);
        }}
      >
        {visible.map((message, index) => {
          const from = text(message.from, 'agent');
          const mine = from === 'you';
          const id = text(message.id, String(index));
          const when = typeof message.at === 'number' ? new Date(message.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
          const kind = text(message.kind);
          return (
            <li key={id} className={cn('flex', mine ? 'justify-end' : 'justify-start', focus && text(message.from) !== focus && text(message.to) !== focus && 'opacity-40')}>
              <button
                type="button"
                aria-label={`${nameOf(from)}${message.to ? ` to ${nameOf(text(message.to))}` : ''}${when ? `, ${when}` : ''}: ${text(message.text)}`}
                aria-pressed={picked === id}
                tabIndex={index === cursor ? 0 : -1}
                className={cn('max-w-[85%] rounded-2xl px-3 py-2 text-left text-sm', mine ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100', index === cursor && 'ring-2 ring-sky-500')}
                onClick={() => { setCursor(index); setPicked(picked === id ? null : id); }}
              >
                <p className={cn('text-[11px]', mine ? 'text-slate-300' : 'text-slate-500')}>
                  {nameOf(from)}{message.to ? ` to ${nameOf(text(message.to))}` : ''}{when ? ` · ${when}` : ''}
                  {kind === 'handoff' ? ' · Handoff' : ''}
                  {kind === 'question' ? ' · Needs you' : ''}
                </p>
                <p>{text(message.text)}</p>
                {picked === id && message.details ? <p className="mt-1 text-xs opacity-80">{String(message.details)}</p> : null}
              </button>
            </li>
          );
        })}
      </ol>
      </div>
      {children}
    </div>
  );
}

export default CollaborationStream;
