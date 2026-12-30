import React, { useEffect, useRef, useState } from 'react';
import { Dialog } from '../../ui/dialog';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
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

function markText(value: string, logos: Record<string, React.ReactNode> | undefined) {
  if (!logos) return value;
  const names = Object.keys(logos).filter(Boolean);
  if (!names.length) return value;
  const parts = value.split(new RegExp(`(${names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g'));
  return parts.map((part, index) => (logos[part] ? <span key={`${part}-${index}`} className="inline-flex items-center gap-1">{logos[part]}{part}</span> : part));
}

export function CollaborationStream({
  agents,
  messages,
  live,
  typing,
  focusAgent,
  onFocusAgentChange,
  selected,
  onSelectedChange,
  onSend,
  placeholder = 'Write a message',
  logos,
  maxHeight = 360,
  title = 'Conversation',
  className,
  children,
}: CollaborationStreamProps) {
  const reduced = usePrefersReducedMotion();
  const people = asRecords(agents).map((agent) => ({ id: text(agent.id, text(agent.name)), name: text(agent.name, text(agent.id, 'Agent')) }));
  const nameOf = (id: string) => people.find((agent) => agent.id === id)?.name ?? (id === 'you' ? 'You' : id);
  const logoMap = logos && typeof logos === 'object' ? (logos as Record<string, React.ReactNode>) : undefined;
  const [innerFocus, setInnerFocus] = useState<string | null>(typeof focusAgent === 'string' ? focusAgent : null);
  const focus = typeof focusAgent === 'string' || focusAgent === null ? (focusAgent as string | null) : innerFocus;
  const tabs = [{ id: '', name: 'Everyone' }, ...people, { id: 'you', name: 'You' }];
  const [tab, setTab] = useState(0);
  const pickFocus = (id: string) => {
    const next = id || null;
    setInnerFocus(next);
    if (typeof onFocusAgentChange === 'function') onFocusAgentChange(next);
  };
  const visible = asRecords(messages).filter((message) => !focus || text(message.from) === focus || text(message.to) === focus);
  const [picked, setPicked] = useState<string | null>(typeof selected === 'string' ? selected : null);
  const [cursor, setCursor] = useState(0);
  const [lit, setLit] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [mention, setMention] = useState(false);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [preview, setPreview] = useState<{ name: string; body: string } | null>(null);
  const nodes = useRef<Record<string, HTMLLIElement | null>>({});
  const field = useRef<HTMLTextAreaElement>(null);
  const jumpTo = (id: string) => {
    const node = nodes.current[id];
    if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
    setLit(id);
    window.setTimeout(() => setLit((current) => (current === id ? null : current)), reduced ? 0 : 1200);
  };
  const pickMessage = (id: string | null) => {
    setPicked(id);
    if (typeof onSelectedChange === 'function') onSelectedChange(id);
  };
  useEffect(() => {
    if (typeof selected === 'string' || selected === null) setPicked(selected as string | null);
  }, [selected]);
  const send = () => {
    const value = draft.trim();
    if (!value || typeof onSend !== 'function') return;
    const named = people.filter((agent) => value.includes(`@${agent.name}`)).map((agent) => agent.id);
    onSend({ text: value, to: named.length ? named.join(',') : (focus ?? 'everyone'), replyTo: replyTo ?? undefined });
    setDraft('');
    setReplyTo(null);
    setMention(false);
  };
  const mentionHits = people.filter((agent) => {
    const at = draft.lastIndexOf('@');
    if (at < 0) return true;
    return agent.name.toLowerCase().includes(draft.slice(at + 1).toLowerCase());
  });
  return (
    <div data-motion={reduced ? 'still' : 'rise'} className={cn('@container rounded-xl border bg-white dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-center justify-between border-b px-3 py-2 text-sm">
        <span className="font-medium dark:text-slate-100">{title}</span>
        {live ? <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700">Live</span> : null}
      </div>
      <div
        role="toolbar"
        aria-label="Agents"
        className="flex gap-1 overflow-x-auto border-b px-3 py-2 [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)]"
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
              pickMessage(picked === id ? null : id);
            }
            if (event.key === 'Escape') {
              pickMessage(null);
              pickFocus('');
            }
          }}
        >
          {visible.length ? visible.map((message, index) => {
            const from = text(message.from, 'agent');
            const mine = from === 'you';
            const id = text(message.id, String(index));
            const when = typeof message.at === 'number' ? new Date(message.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
            const kind = text(message.kind);
            const writing = Boolean(message.typing) || (typing && index === visible.length - 1 && !mine);
            const files = asRecords(message.attachments);
            return (
              <li key={id} ref={(node) => { nodes.current[id] = node; }} data-lit={lit === id ? 'true' : undefined} className={cn('flex flex-col', mine ? 'items-end' : 'items-start', !reduced && 'transition-opacity', ((focus && text(message.from) !== focus && text(message.to) !== focus) || (picked && picked !== id)) && 'opacity-40', lit === id && 'rounded-2xl ring-2 ring-sky-400')}>
                <button
                  type="button"
                  aria-label={`${nameOf(from)}${message.to ? ` to ${nameOf(text(message.to))}` : ''}${when ? `, ${when}` : ''}: ${text(message.text)}`}
                  aria-pressed={picked === id}
                  tabIndex={index === cursor ? 0 : -1}
                  className={cn('max-w-[85%] rounded-2xl px-3 py-2 text-left text-sm @max-[560px]:max-w-full', mine ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100', index === cursor && 'ring-2 ring-sky-500')}
                  onClick={() => { setCursor(index); pickMessage(picked === id ? null : id); }}
                >
                  <p className={cn('flex items-center gap-1 text-[11px]', mine ? 'text-slate-300' : 'text-slate-500')}>
                    {writing ? (
                      <span className={cn('grid h-3 w-3 grid-cols-3 gap-px', !reduced && 'pixel-twinkle')} aria-hidden data-mark="twinkle">
                        {Array.from({ length: 9 }, (_, mark) => <span key={mark} className="rounded-[1px] bg-current" />)}
                      </span>
                    ) : null}
                    {nameOf(from)}{message.to ? ` to ${nameOf(text(message.to))}` : ''}{when ? ` · ${when}` : ''}
                    {kind === 'handoff' ? ' · Handoff' : ''}
                    {kind === 'question' ? ' · Needs you' : ''}
                    {writing ? <span className={cn(!reduced && 'shimmer-slide')}> · Writing…</span> : null}
                  </p>
                  <p>{markText(text(message.text), logoMap)}</p>
                  {picked === id && message.details ? <p className="mt-1 text-xs opacity-80">{String(message.details)}</p> : null}
                </button>
                {message.replyTo ? (
                  <button type="button" className="mt-1 text-xs underline" tabIndex={index === cursor ? 0 : -1} onClick={() => jumpTo(text(message.replyTo))}>
                    Reply to {text(message.replyTo)}
                  </button>
                ) : null}
                {files.length && index === cursor ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {files.map((file, fileIndex) => (
                      <button
                        key={text(file.id, String(fileIndex))}
                        type="button"
                        className="rounded-full border px-2 py-0.5 text-xs"
                        onClick={() => setPreview({ name: text(file.name, text(file.label, 'File')), body: text(file.preview, text(file.name, 'Attachment')) })}
                      >
                        {text(file.name, text(file.label, 'File'))}
                      </button>
                    ))}
                  </div>
                ) : null}
                {onSend && index === cursor ? (
                  <button type="button" className="mt-1 text-xs" onClick={() => { setReplyTo(id); field.current?.focus(); }}>Reply</button>
                ) : null}
              </li>
            );
          }) : <li className="text-sm text-slate-500">No messages yet</li>}
        </ol>
      </div>
      {onSend ? (
        <form
          className="relative border-t p-3"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          {replyTo ? <p className="mb-1 text-xs text-slate-500">Replying to {replyTo}</p> : null}
          <div role="combobox" aria-label="Message and mentions" aria-expanded={mention} aria-controls={mention ? 'stream-mentions' : undefined} aria-haspopup="listbox">
          <textarea
            ref={field}
            aria-label="Message"
            aria-controls={mention ? 'stream-mentions' : undefined}
            placeholder={placeholder}
            className="min-h-16 w-full rounded-md border px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setMention(event.target.value.includes('@'));
            }}
            onKeyDown={(event) => {
              if (event.key === '@') setMention(true);
              if (mention && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                event.preventDefault();
                setMentionIndex((value) => event.key === 'ArrowDown' ? Math.min(mentionHits.length - 1, value + 1) : Math.max(0, value - 1));
              }
              if (mention && (event.key === 'Enter' || event.key === 'Tab') && mentionHits[mentionIndex]) {
                event.preventDefault();
                const at = draft.lastIndexOf('@');
                setDraft(`${draft.slice(0, at)}@${mentionHits[mentionIndex].name} `);
                setMention(false);
                return;
              }
              if (event.key === 'Escape') {
                setMention(false);
                setReplyTo(null);
                return;
              }
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                send();
              }
            }}
          />
          </div>
          {mention ? (
            <ul id="stream-mentions" role="listbox" aria-label="Agents" className={cn('absolute bottom-16 left-3 z-10 rounded-md border bg-white p-1 shadow dark:bg-slate-900', !reduced && 'translate-y-0')}>
              {mentionHits.map((agent, index) => (
                <li key={agent.id} role="presentation">
                  <button type="button" role="option" aria-selected={index === mentionIndex} className={cn('block w-full rounded px-2 py-1 text-left text-sm', index === mentionIndex && 'bg-slate-100')} onClick={() => {
                    const at = draft.lastIndexOf('@');
                    setDraft(`${draft.slice(0, Math.max(0, at))}@${agent.name} `);
                    setMention(false);
                  }}>{agent.name}</button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" className="text-xs" aria-label="Name an agent" onClick={() => { setMention((value) => !value); field.current?.focus(); }}>@</button>
            <button type="submit" className="rounded-md bg-slate-900 px-3 py-1 text-sm text-white">Send</button>
          </div>
        </form>
      ) : null}
      <Dialog open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.name} closeLabel="Close preview">
        <p className="max-h-32 overflow-auto text-sm text-slate-600">{preview?.body}</p>
      </Dialog>
      {children}
    </div>
  );
}

export default CollaborationStream;
