import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type ChatModel = { id: string; name: string; description?: string };
export type ChatApp = { id: string; name: string };
export type ApprovalMode = 'ask' | 'auto' | 'full';

const DEFAULT_FOLDERS = ['Q3 Campaign', 'Brand assets', 'Hiring', 'Research'];
const DEFAULT_APPS: ChatApp[] = [{ id: 'gmail', name: 'Gmail' }, { id: 'slack', name: 'Slack' }, { id: 'clickup', name: 'ClickUp' }];
const PLUS_ITEMS = [
  { id: 'files', label: 'Files and folders' },
  { id: 'folder', label: 'Work in a folder' },
  { id: 'goal', label: 'Goal' },
  { id: 'plan', label: 'Plan mode' },
  { id: 'skill', label: 'Record a skill' },
];

export function ChatComposer({
  placeholder = 'Start by typing...',
  models = [{ id: 'auto', name: 'Auto' }, { id: 'claude', name: 'Claude' }, { id: 'gpt', name: 'ChatGPT' }],
  dictation = 'Draft a short update…',
  onSend,
  onModelChange,
  onAttach,
  onRequestApproval,
  approval = 'ask',
  onApprovalChange,
  onLearnMore,
  folders = DEFAULT_FOLDERS,
  folder,
  onFolderChange,
  apps = DEFAULT_APPS,
  connectedApps = ['gmail'],
  onAppsChange,
  tray = true,
  mentions = [],
  className,
}: {
  placeholder?: string;
  models?: ChatModel[];
  loadMs?: number;
  dictation?: string;
  onSend?: (message: string, details: { model: string }) => void;
  onModelChange?: (model: ChatModel) => void;
  onAttach?: ((item?: string) => void);
  onRequestApproval?: () => void;
  approval?: ApprovalMode;
  onApprovalChange?: (mode: ApprovalMode) => void;
  onLearnMore?: () => void;
  folders?: string[];
  folder?: string;
  onFolderChange?: (folder: string | null) => void;
  apps?: ChatApp[];
  connectedApps?: string[];
  onAppsChange?: (connected: string[]) => void;
  foot?: React.ReactNode;
  tray?: boolean;
  mentions?: { id: string; name: string }[];
  className?: string;
}) {
  const [value, setValue] = useState('');
  const [model, setModel] = useState(models[0]?.id ?? 'auto');
  const [mode, setMode] = useState<ApprovalMode>(approval);
  const [open, setOpen] = useState<'plus' | 'model' | 'approval' | 'folder' | 'apps' | null>(null);
  const [active, setActive] = useState(0);
  const [pickedFolder, setPickedFolder] = useState<string | null>(folder ?? null);
  const [connected, setConnected] = useState(connectedApps);
  const [recording, setRecording] = useState(false);
  const [heard, setHeard] = useState('');
  const [live, setLive] = useState(`${models[0]?.name ?? 'Auto'} selected`);
  const [mentionOpen, setMentionOpen] = useState(false);
  const modelList = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    if (open === 'model') modelList.current?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onTab = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Tab') setOpen(null);
    };
    document.addEventListener('keydown', onTab);
    return () => document.removeEventListener('keydown', onTab);
  }, [open]);
  const mentionQuery = value.includes('@') ? value.slice(value.lastIndexOf('@') + 1).toLowerCase() : '';
  const mentionHits = mentions.filter((item) => item.name.toLowerCase().includes(mentionQuery));
  const modelName = models.find((item) => item.id === model)?.name ?? model;
  const approvalLabel = mode === 'full' ? 'Full access' : mode === 'auto' ? 'Approve for me' : 'Request approval';

  const send = () => {
    if (!value.trim()) return;
    onSend?.(value.trim(), { model });
    setValue('');
  };

  const close = () => setOpen(null);

  const onKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (mentionOpen && mentionHits[0] && (event.key === 'Enter' || event.key === 'Tab') && !event.shiftKey) {
      event.preventDefault();
      const at = value.lastIndexOf('@');
      setValue(`${value.slice(0, Math.max(0, at))}@${mentionHits[0].name} `);
      setMentionOpen(false);
      return;
    }
    if (event.key === 'Escape' && mentionOpen) {
      event.preventDefault();
      setMentionOpen(false);
      return;
    }
    if (event.key === 'Escape' && recording) {
      event.preventDefault();
      setRecording(false);
      setHeard('');
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  const menuKey = (event: KeyboardEvent, count: number, pick: (index: number) => void) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((value) => (value + 1) % count);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((value) => (value - 1 + count) % count);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActive(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActive(count - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pick(active);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      close();
    }
  };

  const connectedMarks = useMemo(() => apps.filter((app) => connected.includes(app.id)).slice(0, 3), [apps, connected]);

  return (
    <form
      data-motion={reduced ? 'still' : 'morph'}
      className={cn('max-w-[560px] overflow-hidden rounded-2xl border bg-white dark:bg-slate-900', className)}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        send();
      }}
    >
      <div className="p-3" onClick={(event) => (event.currentTarget.querySelector('textarea') as HTMLTextAreaElement | null)?.focus()}>
        <textarea
          aria-label={placeholder}
          className={cn('min-h-20 w-full resize-none bg-transparent text-[13px] outline-none', recording && 'text-slate-400')}
          placeholder={placeholder}
          value={recording ? heard || dictation : value}
          onChange={(event) => {
            setValue(event.target.value);
            setMentionOpen(mentions.length > 0 && event.target.value.includes('@'));
          }}
          onKeyDown={onKey}
        />
        {mentionOpen && mentionHits.length ? (
          <ul role="listbox" aria-label="Agents to name" className="mt-2 rounded-md border bg-white p-1 shadow">
            {mentionHits.map((item) => (
                  <li key={item.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  className="block w-full rounded px-2 py-1 text-left text-sm"
                  onClick={() => {
                    const at = value.lastIndexOf('@');
                    setValue(`${value.slice(0, Math.max(0, at))}@${item.name} `);
                    setMentionOpen(false);
                  }}
                >
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div className="relative">
            <Button type="button" variant="secondary" size="sm" aria-label="Add" aria-expanded={open === 'plus'} aria-haspopup="menu" aria-controls="composer-add-menu" onClick={() => { setOpen(open === 'plus' ? null : 'plus'); setActive(0); }} onKeyDown={(event) => { if (event.key === 'Tab' && open === 'plus') close(); if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setOpen('plus'); } }}>
              +
            </Button>
            {open === 'plus' ? (
              <ul id="composer-add-menu" role="menu" tabIndex={0} aria-label="Add" aria-activedescendant={`plus-${PLUS_ITEMS[active]?.id}`} className="absolute bottom-9 left-0 z-10 min-w-48 rounded-md border bg-white p-1 shadow" onKeyDown={(event) => menuKey(event, PLUS_ITEMS.length, (index) => { onAttach?.(PLUS_ITEMS[index].id); close(); })}>
                {PLUS_ITEMS.map((item, index) => (
                  <li key={item.id} role="presentation">
                    <button id={`plus-${item.id}`} type="button" role="menuitem" tabIndex={-1} className={cn('block w-full rounded px-2 py-1 text-left text-sm', index === active && 'bg-slate-100')} onClick={() => { onAttach?.(item.id); close(); }}>
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="relative">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              role="combobox"
              aria-label="Model"
              aria-expanded={open === 'model'}
              aria-haspopup="listbox"
              aria-controls="composer-model-list"
              aria-activedescendant={open === 'model' ? `model-${models[active]?.id}` : undefined}
              onClick={() => { setOpen(open === 'model' ? null : 'model'); setActive(Math.max(0, models.findIndex((item) => item.id === model))); }}
              onKeyDown={(event) => {
                if (event.key === 'Tab' && open === 'model') close();
                if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setOpen('model');
                }
              }}
            >
              {modelName}
            </Button>
            {open === 'model' ? (
              <ul ref={modelList} id="composer-model-list" role="listbox" tabIndex={0} aria-label="Model" aria-activedescendant={`model-${models[active]?.id}`} className="absolute bottom-9 left-0 z-10 min-w-40 rounded-md border bg-white p-1 shadow" onKeyDown={(event) => menuKey(event, models.length, (index) => {
                const next = models[index];
                setModel(next.id);
                onModelChange?.(next);
                setLive(`${next.name} selected`);
                close();
              })}>
                {models.map((item, index) => (
                  <li key={item.id} role="presentation">
                    <button id={`model-${item.id}`} type="button" role="option" tabIndex={-1} aria-selected={item.id === model} className={cn('block w-full rounded px-2 py-1 text-left text-sm', index === active && 'bg-slate-100')} onClick={() => { setModel(item.id); onModelChange?.(item); setLive(`${item.name} selected`); close(); }}>
                      {item.name}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="relative">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-expanded={open === 'approval'}
              aria-haspopup="listbox"
              className={mode === 'full' ? 'text-rose-700' : undefined}
              onClick={() => { setOpen(open === 'approval' ? null : 'approval'); setActive(0); onRequestApproval?.(); }}
              onKeyDown={(event) => { if (event.key === 'Tab' && open === 'approval') close(); if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setOpen('approval'); } }}
            >
              {approvalLabel}
            </Button>
            {open === 'approval' ? (
              <ul role="listbox" aria-label="Approval" className="absolute bottom-9 left-0 z-10 min-w-56 rounded-md border bg-white p-1 shadow" onKeyDown={(event) => menuKey(event, 3, (index) => {
                const next = (['ask', 'auto', 'full'] as ApprovalMode[])[index];
                setMode(next);
                onApprovalChange?.(next);
                setLive(`${next === 'full' ? 'Full access' : next === 'auto' ? 'Approve for me' : 'Request approval'} selected`);
                close();
              })}>
                {([['ask', 'Request approval'], ['auto', 'Approve for me'], ['full', 'Full access']] as const).map(([id, label], index) => (
                  <li key={id} role="presentation">
                    <button type="button" role="option" aria-selected={mode === id} className={cn('block w-full rounded px-2 py-1 text-left text-sm', index === active && 'bg-slate-100')} onClick={() => { setMode(id); onApprovalChange?.(id); setLive(`${label} selected`); close(); }}>
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {open === 'approval' ? (
              <button type="button" className="mt-1 block w-full px-2 py-1 text-left text-xs text-slate-500" onClick={() => onLearnMore?.()}>Learn more</button>
            ) : null}
          </div>
          <Button type="button" variant="ghost" size="sm" aria-pressed={recording} onClick={() => { setRecording((value) => !value); setHeard(recording ? '' : dictation); }}>
            {recording ? 'Stop' : 'Record'}
          </Button>
          {recording ? (
            <>
              <span role="status" className="text-xs text-slate-500">Recording</span>
              <span aria-hidden data-trace="recording" className="flex h-4 items-end gap-px">
                {Array.from({ length: 14 }, (_, index) => (
                  <span key={index} className="w-0.5 rounded-full bg-slate-400" style={{ height: `${4 + ((index * 3) % 10)}px` }} />
                ))}
              </span>
            </>
          ) : null}
          <Button type="submit" size="sm" className="ml-auto">Send</Button>
        </div>
      </div>
      {tray ? (
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {folders.length ? (
            <div className="relative min-w-0">
              <button type="button" className="max-w-[10rem] truncate" aria-expanded={open === 'folder'} aria-haspopup="listbox" onClick={() => setOpen(open === 'folder' ? null : 'folder')} onKeyDown={(event) => { if (event.key === 'Tab' && open === 'folder') close(); }}>
                {pickedFolder ?? 'Work in a folder'}
              </button>
              {open === 'folder' ? (
                <ul role="listbox" aria-label="Folders" className="absolute bottom-7 left-0 z-10 min-w-40 rounded-md border bg-white p-1 shadow">
                  {folders.map((item) => (
                    <li key={item} role="presentation">
                      <button type="button" role="option" aria-selected={pickedFolder === item} className="block w-full rounded px-2 py-1 text-left" onClick={() => {
                        const next = pickedFolder === item ? null : item;
                        setPickedFolder(next);
                        onFolderChange?.(next);
                        setLive(next ? `${next} selected` : 'Left the folder');
                        close();
                      }}>
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          <div className="relative ml-auto">
            <button type="button" aria-expanded={open === 'apps'} aria-haspopup="menu" onClick={() => setOpen(open === 'apps' ? null : 'apps')} onKeyDown={(event) => { if (event.key === 'Tab' && open === 'apps') close(); }}>
              Connect apps {connectedMarks.map((app) => app.name).join(', ')}
            </button>
            {open === 'apps' ? (
              <ul role="menu" aria-label="Apps" className="absolute bottom-7 right-0 z-10 min-w-40 rounded-md border bg-white p-1 shadow">
                {apps.map((app) => {
                  const on = connected.includes(app.id);
                  return (
                    <li key={app.id} role="presentation">
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={on}
                        className="block w-full rounded px-2 py-1 text-left"
                        onClick={() => {
                          const next = on ? connected.filter((id) => id !== app.id) : [...connected, app.id];
                          setConnected(next);
                          onAppsChange?.(next);
                          setLive(`${app.name} ${on ? 'disconnected' : 'connected'}`);
                        }}
                      >
                        {app.name}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="sr-only" aria-live="polite">{live}</div>
    </form>
  );
}
