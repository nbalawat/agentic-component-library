import { FormEvent, KeyboardEvent, ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type ChatModel = { id: string; name: string; description?: string };
export type ChatApp = { id: string; name: string };
export type ApprovalMode = 'ask' | 'auto' | 'full';

const DEFAULT_MODELS: ChatModel[] = [
  { id: 'auto', name: 'Auto', description: 'Pick a model for the task' },
  { id: 'claude', name: 'Claude', description: 'Careful writing and review' },
  { id: 'gpt', name: 'ChatGPT', description: 'Fast general answers' },
];
const DEFAULT_FOLDERS = ['Q3 Campaign', 'Brand assets', 'Hiring', 'Research'];
const DEFAULT_APPS: ChatApp[] = [
  { id: 'gmail', name: 'Gmail' },
  { id: 'slack', name: 'Slack' },
  { id: 'clickup', name: 'ClickUp' },
];
const DEFAULT_CONNECTED = ['gmail'];
const PLUS_ITEMS = [
  { id: 'files', label: 'Files and folders' },
  { id: 'claude', label: 'Attach Claude' },
  { id: 'folder', label: 'Work in a folder' },
  { id: 'goal', label: 'Set a goal' },
  { id: 'plan', label: 'Plan mode', check: true },
  { id: 'skill', label: 'Record a skill' },
  { id: 'draw', label: 'Draw' },
  { id: 'documents', label: 'Documents' },
  { id: 'pdf', label: 'PDF' },
] as const;
const APPROVALS: { id: ApprovalMode; label: string; detail: string }[] = [
  { id: 'ask', label: 'Request approval', detail: 'Always ask before editing outside files or using the internet' },
  { id: 'auto', label: 'Approve for me', detail: 'Only ask for potentially unsafe actions' },
  { id: 'full', label: 'Full access', detail: 'Unrestricted access to the internet and all files on your computer' },
];

type MenuName = 'plus' | 'approval' | 'model' | 'folder' | 'apps';

export function ChatComposer({
  placeholder = 'Start by typing...',
  models = DEFAULT_MODELS,
  dictation = 'Draft a short update…',
  onSend,
  onModelChange,
  onAttach,
  approval = 'ask',
  onApprovalChange,
  onLearnMore,
  onRequestApproval,
  folders = DEFAULT_FOLDERS,
  folder,
  onFolderChange,
  apps = DEFAULT_APPS,
  connectedApps = DEFAULT_CONNECTED,
  onAppsChange,
  foot,
  tray = true,
  className,
}: {
  placeholder?: string;
  models?: ChatModel[];
  loadMs?: number;
  dictation?: string;
  onSend?: (message: string, details: { model: string }) => void;
  onModelChange?: (model: ChatModel) => void;
  onAttach?: ((item: string) => void) | (() => void);
  approval?: ApprovalMode;
  onApprovalChange?: (mode: ApprovalMode) => void;
  onLearnMore?: () => void;
  onRequestApproval?: () => void;
  folders?: string[];
  folder?: string;
  onFolderChange?: (folder: string | null) => void;
  apps?: ChatApp[];
  connectedApps?: string[];
  onAppsChange?: (connected: string[]) => void;
  foot?: ReactNode;
  tray?: boolean;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const fieldId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState('');
  const [model, setModel] = useState(models[0]?.id ?? 'auto');
  const [mode, setMode] = useState<ApprovalMode>(approval);
  const [pickedFolder, setPickedFolder] = useState<string | null>(folder ?? null);
  const [connected, setConnected] = useState(connectedApps);
  const [planMode, setPlanMode] = useState(false);
  const [menu, setMenu] = useState<MenuName | null>(null);
  const [active, setActive] = useState(0);
  const [recording, setRecording] = useState(false);
  const [heard, setHeard] = useState('');
  const [announce, setAnnounce] = useState('');
  const menuButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => setMode(approval), [approval]);
  useEffect(() => setPickedFolder(folder ?? null), [folder]);
  useEffect(() => setConnected(connectedApps), [connectedApps]);

  useEffect(() => {
    if (!recording) return;
    const words = dictation.split(/\s+/);
    let index = 0;
    setHeard('');
    const id = window.setInterval(() => {
      index += 1;
      setHeard(words.slice(0, index).join(' '));
      if (index >= words.length) {
        window.clearInterval(id);
        setRecording(false);
        setValue((current) => [current, words.join(' ')].filter(Boolean).join(' '));
        setHeard('');
      }
    }, reduced ? 0 : 280);
    return () => window.clearInterval(id);
  }, [dictation, recording, reduced]);

  const modelOptions = models;
  const folderOptions = folders;
  const appOptions = apps;
  const currentModel = modelOptions.find((item) => item.id === model) ?? modelOptions[0];
  const approvalCopy = APPROVALS.find((item) => item.id === mode) ?? APPROVALS[0];

  const items = useMemo(() => {
    if (menu === 'plus') return PLUS_ITEMS.map((item) => ({ id: item.id, label: item.label }));
    if (menu === 'approval') return APPROVALS.map((item) => ({ id: item.id, label: item.label }));
    if (menu === 'model') return modelOptions.map((item) => ({ id: item.id, label: item.name }));
    if (menu === 'folder') return folderOptions.map((item) => ({ id: item, label: item }));
    if (menu === 'apps') return appOptions.map((item) => ({ id: item.id, label: item.name }));
    return [];
  }, [appOptions, folderOptions, menu, modelOptions]);

  const closeMenu = (restore = true) => {
    setMenu(null);
    if (restore) menuButton.current?.focus();
  };

  const openMenu = (name: MenuName, button: HTMLButtonElement) => {
    menuButton.current = button;
    setMenu(name);
    setActive(0);
  };

  const pick = (id: string) => {
    if (menu === 'plus') {
      if (id === 'plan') {
        setPlanMode((value) => !value);
        setAnnounce(planMode ? 'Plan mode off' : 'Plan mode on');
      }
      if (id === 'folder') openMenu('folder', menuButton.current!);
      (onAttach as ((item: string) => void) | undefined)?.(id);
      if (id !== 'folder') closeMenu();
      return;
    }
    if (menu === 'approval') {
      const next = id as ApprovalMode;
      setMode(next);
      onApprovalChange?.(next);
      if (next === 'ask') onRequestApproval?.();
      setAnnounce(APPROVALS.find((item) => item.id === next)?.label ?? next);
      closeMenu();
      return;
    }
    if (menu === 'model') {
      const next = modelOptions.find((item) => item.id === id);
      if (next) {
        setModel(next.id);
        onModelChange?.(next);
        setAnnounce(`${next.name} selected`);
      }
      closeMenu();
      return;
    }
    if (menu === 'folder') {
      const next = pickedFolder === id ? null : id;
      setPickedFolder(next);
      onFolderChange?.(next);
      setAnnounce(next ? `Working in ${next}` : 'Left the folder');
      closeMenu();
      return;
    }
    if (menu === 'apps') {
      const next = connected.includes(id) ? connected.filter((item) => item !== id) : [...connected, id];
      setConnected(next);
      onAppsChange?.(next);
      setAnnounce(`${appOptions.find((item) => item.id === id)?.name ?? id} ${next.includes(id) ? 'connected' : 'disconnected'}`);
    }
  };

  const send = () => {
    if (!value.trim()) return;
    onSend?.(value.trim(), { model: currentModel?.id ?? model });
    setValue('');
  };

  const onFieldKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!menu) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
    }
    if (event.key === 'Tab') closeMenu(false);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => Math.min(items.length - 1, index + 1));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    }
    if (event.key === 'Home') {
      event.preventDefault();
      setActive(0);
    }
    if (event.key === 'End') {
      event.preventDefault();
      setActive(Math.max(0, items.length - 1));
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const item = items[active];
      if (item) pick(item.id);
    }
  };

  const onButtonKey = (event: KeyboardEvent<HTMLButtonElement>, name: MenuName) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      openMenu(name, event.currentTarget);
    }
  };

  return (
    <form
      ref={rootRef}
      className={cn('max-w-[560px] overflow-hidden rounded-2xl border bg-white text-[13px] dark:border-slate-700 dark:bg-slate-900', className)}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        send();
      }}
    >
      <div
        className="bg-white p-3 dark:bg-slate-900"
        onClick={() => fieldRef.current?.focus()}
      >
        <textarea
          id={fieldId}
          ref={fieldRef}
          aria-label={placeholder}
          className="min-h-20 w-full resize-none bg-transparent text-[13px] outline-none"
          placeholder={placeholder}
          value={recording ? `${value}${value ? ' ' : ''}${heard}` : value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onFieldKey}
        />
        {recording ? <p className="text-xs text-slate-400" aria-hidden>Listening… {heard}</p> : null}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            aria-label="Add"
            aria-expanded={menu === 'plus'}
            aria-haspopup="menu"
            onClick={(event) => (menu === 'plus' ? closeMenu() : openMenu('plus', event.currentTarget))}
            onKeyDown={(event) => onButtonKey(event, 'plus')}
          >
            +
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'full' ? 'destructive' : 'secondary'}
            aria-expanded={menu === 'approval'}
            aria-haspopup="listbox"
            className={cn(!reduced && 'transition-[filter]')}
            onClick={(event) => (menu === 'approval' ? closeMenu() : openMenu('approval', event.currentTarget))}
            onKeyDown={(event) => onButtonKey(event, 'approval')}
          >
            <span className="max-[399px]:sr-only">{approvalCopy.label}</span>
            <span className="hidden max-[399px]:inline" aria-hidden>{mode === 'full' ? '!' : 'Ask'}</span>
          </Button>
          {modelOptions.length ? (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              aria-label="Model"
              aria-expanded={menu === 'model'}
              aria-haspopup="listbox"
              onClick={(event) => (menu === 'model' ? closeMenu() : openMenu('model', event.currentTarget))}
              onKeyDown={(event) => onButtonKey(event, 'model')}
            >
              {currentModel?.name ?? 'Model'}
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="secondary"
            aria-pressed={recording}
            onClick={() => {
              if (recording) {
                setRecording(false);
                setHeard('');
                return;
              }
              setRecording(true);
            }}
          >
            {recording ? 'Stop' : 'Record'}
          </Button>
          <Button type="submit" size="sm" className="ml-auto">Send</Button>
        </div>
      </div>
      {tray ? (
        <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 dark:bg-slate-800">
          {foot ?? (
            <>
              {folderOptions.length ? (
                <button
                  type="button"
                  className="min-w-0 truncate text-left text-xs"
                  title={pickedFolder ?? 'Work in a folder'}
                  aria-expanded={menu === 'folder'}
                  aria-haspopup="listbox"
                  onClick={(event) => (menu === 'folder' ? closeMenu() : openMenu('folder', event.currentTarget))}
                  onKeyDown={(event) => onButtonKey(event, 'folder')}
                >
                  {pickedFolder ?? 'Work in a folder'}
                </button>
              ) : null}
              {appOptions.length ? (
                <button
                  type="button"
                  className="ml-auto shrink-0 text-xs"
                  aria-expanded={menu === 'apps'}
                  aria-haspopup="menu"
                  onClick={(event) => (menu === 'apps' ? closeMenu() : openMenu('apps', event.currentTarget))}
                  onKeyDown={(event) => onButtonKey(event, 'apps')}
                >
                  Connect apps
                  <span className="ml-1 text-slate-500">{connected.map((id) => appOptions.find((item) => item.id === id)?.name ?? id).join(', ')}</span>
                </button>
              ) : null}
            </>
          )}
        </div>
      ) : null}
      {menu ? (
        <div
          role={menu === 'plus' || menu === 'apps' ? 'menu' : 'listbox'}
          aria-label={menu === 'plus' ? 'Add' : menu === 'approval' ? 'Approval' : menu === 'model' ? 'Model' : menu === 'folder' ? 'Folder' : 'Apps'}
          aria-activedescendant={`${fieldId}-${menu}-${items[active]?.id ?? ''}`}
          tabIndex={-1}
          className="border-t bg-white p-2 dark:bg-slate-900"
          onKeyDown={onMenuKey}
          ref={(node) => node?.focus()}
        >
          {menu === 'approval' ? (
            <button type="button" className="mb-1 text-xs text-accent" onClick={() => onLearnMore?.()}>Learn more</button>
          ) : null}
          {items.map((item, index) => {
            const checked = menu === 'apps' ? connected.includes(item.id) : menu === 'plus' && item.id === 'plan' ? planMode : undefined;
            return (
              <button
                key={item.id}
                id={`${fieldId}-${menu}-${item.id}`}
                type="button"
                role={menu === 'plus' && item.id === 'plan' ? 'menuitemcheckbox' : menu === 'apps' ? 'menuitemcheckbox' : menu === 'plus' ? 'menuitem' : 'option'}
                aria-checked={checked}
                aria-selected={menu !== 'plus' && menu !== 'apps' ? index === active : undefined}
                className={cn('flex w-full rounded-md px-2 py-1.5 text-left text-sm', index === active && 'bg-slate-100 dark:bg-slate-800')}
                onMouseEnter={() => setActive(index)}
                onClick={() => pick(item.id)}
              >
                {item.label}
                {checked ? ' · on' : ''}
              </button>
            );
          })}
        </div>
      ) : null}
      <div className="sr-only" aria-live="polite">{announce || `${currentModel?.name ?? 'Model'} selected`}</div>
    </form>
  );
}
