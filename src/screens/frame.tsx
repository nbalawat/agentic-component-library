import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '../ui/avatar';
import { Button } from '../ui/button';
import { EmptyState } from '../ui/empty-state';
import { Skeleton } from '../ui/skeleton';
import { cn } from '../lib/cn';
import { ArtifactView, DEFAULT_ARTIFACTS, type Artifact } from './artifacts';
import type { ScreenBaseProps, ScreenUser } from './types';

export type ShellVariant = 'inset' | 'flat' | 'floating' | 'island';

const DEFAULT_NAV = ['Home', 'Chat', 'Agents', 'Runs', 'Tasks', 'Settings'];
const DEFAULT_PROJECTS = ['Q3 Campaign', 'Brand assets', 'Hiring', 'Research'];
const ACCOUNT_ITEMS = ['Language', 'Appearance', 'Integrations', 'Settings', 'Apps', 'Changelog', 'Help', 'Log out'];
const TOOLS = [
  { id: 'terminal', label: 'Terminal', shortcut: '⌃`' },
  { id: 'browser', label: 'Browser', shortcut: '⌘⇧B' },
  { id: 'notes', label: 'Notes', shortcut: '⌘⇧N' },
];
const SOURCES = [
  { id: 'geo', title: 'GEO: Generative Engine Optimization', source: 'arxiv.org', mark: 'A', artifact: 'geo.md' },
  { id: 'tokens', title: 'Design tokens – naming guide', source: 'notion.so', mark: 'N', artifact: 'tokens.md' },
  { id: 'checklist', title: 'Q3 launch checklist', source: 'linear.app', mark: 'L', artifact: 'checklist.csv' },
  { id: 'budget', title: 'Q3 launch budget', source: 'sheets.google.com', mark: 'S', artifact: 'budget.csv' },
];
const CHAT_MENU = ['Rename', 'Pin', 'Unread', 'Project', 'Section', 'Share', 'Copy', 'New window', 'Archive'] as const;
export type ShellChat = { id: string; title: string; folder?: string; pinned?: boolean; unread?: boolean; section?: string };
export type WidthRange = { default?: number; min?: number; max?: number };
export type WorkAreaOptions = {
  artifacts?: Record<string, Artifact>;
  defaultTabs?: string[];
  initialTabs?: string[];
  onOpenArtifact?: (name: string) => void;
  onArtifactChange?: (artifact: Artifact) => void;
};
export type WorkAreaHandle = {
  tabs: string[];
  tab: string;
  artifacts: Record<string, Artifact>;
  from: Record<string, string>;
  open: (name: string, from?: string) => void;
  show: (id: string) => void;
  openNew: () => void;
  artifact: (name: string) => Artifact | undefined;
  setArtifact: (next: Artifact) => void;
  close: (name: string) => string | null;
  resetTabs: () => void;
};

const WorkAreaContext = createContext<WorkAreaHandle | null>(null);

function isWorkAreaHandle(value: unknown): value is WorkAreaHandle {
  return Boolean(value && typeof value === 'object' && 'open' in value && 'artifact' in value);
}

export function useWorkArea(options: WorkAreaOptions = {}): WorkAreaHandle {
  const startTabs = options.initialTabs ?? options.defaultTabs ?? ['New tab'];
  const [artifacts, setArtifacts] = useState<Record<string, Artifact>>(options.artifacts ?? DEFAULT_ARTIFACTS);
  const [tabs, setTabs] = useState<string[]>(startTabs);
  const [tab, setTab] = useState(startTabs[0] ?? 'New tab');
  const [from, setFrom] = useState<Record<string, string>>({});
  const defaults = options.defaultTabs ?? startTabs;
  const tabsRef = useRef(tabs);
  const tabRef = useRef(tab);
  tabsRef.current = tabs;
  tabRef.current = tab;
  return {
    tabs,
    tab,
    artifacts,
    from,
    open(name: string, line?: string) {
      setTabs((current) => (current.includes(name) ? current : [...current, name]));
      setTab(name);
      if (line) setFrom((current) => ({ ...current, [name]: line }));
      options.onOpenArtifact?.(name);
    },
    show(id: string) { setTab(id); },
    openNew() {
      setTabs((current) => (current.includes('New tab') ? current : [...current, 'New tab']));
      setTab('New tab');
    },
    artifact(name: string) { return artifacts[name]; },
    setArtifact(next: Artifact) {
      setArtifacts((current) => ({ ...current, [next.name]: next }));
      options.onArtifactChange?.(next);
    },
    close(name: string) {
      const currentTabs = tabsRef.current;
      const index = currentTabs.indexOf(name);
      const next = currentTabs.filter((item) => item !== name);
      tabsRef.current = next;
      setTabs(next);
      if (!next.length) {
        setTab(defaults[0] ?? 'New tab');
        return null;
      }
      const neighbour = next[Math.max(0, index - 1)] ?? next[0];
      tabRef.current = neighbour;
      setTab(neighbour);
      return neighbour;
    },
    resetTabs() {
      setTabs(defaults);
      setTab(defaults[0] ?? 'New tab');
    },
  };
}

export function useShellWorkArea() {
  const fallback = useWorkArea();
  return useContext(WorkAreaContext) ?? fallback;
}

export function ArtifactChips({ names, onOpen }: { names: string[]; onOpen: (name: string) => void }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {names.map((name) => (
        <li key={name}>
          <button type="button" className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs" onClick={() => onOpen(name)}>
            <span aria-hidden>{name.includes('.') ? name.split('.').pop()?.toUpperCase() : 'DIR'}</span>
            {name}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ShellSpinner({ size = 14, label, className }: { size?: number; label?: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)} role={label ? 'status' : undefined} aria-label={label}>
      <span className="inline-block animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" style={{ width: size, height: size }} aria-hidden />
      {label}
    </span>
  );
}

export function ShellSkeleton({ width = '100%', height = 12, radius = 6, className }: { width?: number | string; height?: number | string; radius?: number; className?: string }) {
  return <span className={cn('block animate-pulse bg-slate-200 motion-reduce:animate-none dark:bg-slate-700', className)} style={{ width, height, borderRadius: radius }} />;
}

export function ShellLoading({ label = 'Loading', className, children }: { label?: string; className?: string; children: ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setShow(true), 150);
    return () => window.clearTimeout(timer);
  }, []);
  if (!show) return null;
  return <div className={className} role="status" aria-busy="true" aria-label={label}>{children}</div>;
}

export function ScreenLoading({ label = 'Loading screen' }: { label?: string }) {
  return (
    <div className="space-y-3 p-4" role="status" aria-busy="true" aria-label={label}>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

export function ScreenEmpty({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return <EmptyState title={title} description={description} action={action} />;
}

function ChatRow({
  chat,
  menuOpen,
  onOpen,
  onMenu,
  onPin,
  onAction,
  onDrag,
}: {
  chat: ShellChat;
  menuOpen: boolean;
  onOpen: () => void;
  onMenu: () => void;
  onPin: () => void;
  onAction: (action: string) => void;
  onDrag: () => void;
}) {
  return (
    <div className="group relative ml-3 flex items-center" draggable onDragStart={onDrag}>
      <button type="button" className="min-w-0 flex-1 truncate rounded-md px-2 py-1 text-left text-xs hover:bg-slate-100" onClick={onOpen}>
        {chat.title}{chat.unread ? ' · Unread' : ''}
      </button>
      <button type="button" className="px-1 text-xs opacity-0 group-hover:opacity-100 focus:opacity-100" aria-label={`Pin ${chat.title}`} onClick={onPin}>📌</button>
      <button type="button" className="px-1 text-xs" aria-label={`Chat actions for ${chat.title}`} aria-expanded={menuOpen} onClick={onMenu}>⋯</button>
      {menuOpen ? (
        <div role="menu" aria-label={`Actions for ${chat.title}`} className="absolute right-0 top-6 z-20 w-36 rounded-xl border bg-white p-1 text-xs shadow-md">
          {CHAT_MENU.map((item) => (
            <button key={item} type="button" role="menuitem" className="block w-full rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => onAction(item)}>
              {item}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function NewTabPanel({ onOpen }: { onOpen: (name: string, from?: string) => void }) {
  const [tool, setTool] = useState<string | null>(null);
  return (
    <div className="space-y-3 text-sm">
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tools</h2>
        <ul className="mt-1 space-y-1">
          {TOOLS.map((item) => (
            <li key={item.id}>
              <button type="button" className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => setTool(item.id)}>
                <span>{item.label}</span>
                <kbd className="text-[10px] text-slate-400">{item.shortcut}</kbd>
              </button>
            </li>
          ))}
        </ul>
        {tool === 'terminal' ? <pre className="mt-2 rounded-md bg-slate-900 p-2 text-xs text-slate-100">$ ready</pre> : null}
        {tool === 'browser' ? <p className="mt-2 text-xs text-slate-500">docs.acme.example/pricing · last opened 2 min ago</p> : null}
        {tool === 'notes' ? <textarea aria-label="Workspace notes" className="mt-2 min-h-20 w-full rounded-md border p-2 text-sm" defaultValue="Ask Priya before publishing." /> : null}
      </section>
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Suggested</h2>
        <ul className="mt-1 space-y-1">
          {SOURCES.map((item) => (
            <li key={item.id}>
              <button type="button" className="flex w-full items-start gap-2 rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => onOpen(item.artifact, item.source)}>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[10px] font-semibold">{item.mark}</span>
                <span>
                  <span className="block">{item.title}</span>
                  <span className="block text-xs text-slate-500">{item.source}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function ScreenFrame({
  title,
  workspace = 'affectui',
  user = { name: 'Alex Morgan', email: 'alex@fieldwork.co' },
  nav = DEFAULT_NAV,
  active,
  onNavigate,
  variant = 'inset',
  work,
  actions,
  children,
  className,
  defaultWorkOpen,
  workTitle,
  projects = DEFAULT_PROJECTS,
  sideCards = true,
  chats,
  onOpenChat,
  header,
  panel,
  panelTitle,
  panelHeading,
  defaultPanelOpen,
  panelWidth,
  sidebarWidth: sidebarRange,
  layout,
  workArea,
}: ScreenBaseProps & {
  title: string;
  nav?: string[];
  active?: string;
  variant?: ShellVariant;
  work?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  user?: ScreenUser;
  defaultWorkOpen?: boolean;
  workTitle?: string;
  projects?: string[];
  sideCards?: boolean;
  chats?: ShellChat[];
  onOpenChat?: (chat: ShellChat) => void;
  header?: { title: ReactNode; actions?: ReactNode } | false;
  panel?: ReactNode;
  panelTitle?: string;
  panelHeading?: ReactNode;
  defaultPanelOpen?: boolean;
  panelWidth?: WidthRange;
  sidebarWidth?: WidthRange;
  layout?: 'inset' | 'flat';
  workArea?: WorkAreaOptions | WorkAreaHandle;
}) {
  const panelName = panelTitle || workTitle || (panel ? 'Workspace' : 'Details');
  const workContent = panel ?? work;
  const sidebarMin = sidebarRange?.min ?? 220;
  const sidebarMax = sidebarRange?.max ?? 380;
  const sidebarDefault = sidebarRange?.default ?? 272;
  const workMin = panelWidth?.min ?? 280;
  const workMax = panelWidth?.max ?? 560;
  const workDefault = panelWidth?.default ?? 360;
  const handle = isWorkAreaHandle(workArea) ? workArea : undefined;
  const options: WorkAreaOptions = !handle && workArea && typeof workArea === 'object' ? workArea : {};
  const internal = useWorkArea({
    artifacts: options.artifacts ?? DEFAULT_ARTIFACTS,
    defaultTabs: options.defaultTabs ?? (workContent ? [panelName] : ['New tab']),
    initialTabs: options.initialTabs ?? (workContent ? [panelName] : ['New tab']),
    onOpenArtifact: options.onOpenArtifact,
    onArtifactChange: options.onArtifactChange,
  });
  const area = handle ?? internal;
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(sidebarDefault);
  const [workOpen, setWorkOpen] = useState(defaultPanelOpen ?? defaultWorkOpen ?? Boolean(workContent));
  const [workWidth, setWorkWidth] = useState(workDefault);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const tabs = area.tabs;
  const tab = area.tab;
  const artifacts = area.artifacts;
  const [live, setLive] = useState('');
  const [tabMenu, setTabMenu] = useState<{ x: number; y: number } | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [sidebarDrawer, setSidebarDrawer] = useState(false);
  const [chatRows, setChatRows] = useState(chats ?? []);
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>(() => Object.fromEntries((projects ?? DEFAULT_PROJECTS).map((project) => [project, true])));
  const [chatMenu, setChatMenu] = useState<string | null>(null);
  const [dragChat, setDragChat] = useState<string | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const openButtonRef = useRef<HTMLSpanElement>(null);
  const newTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setChatRows(chats ?? []);
  }, [chats]);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 899px)');
    const sync = () => setNarrow(media.matches);
    sync();
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, []);
  useEffect(() => {
    if (defaultWorkOpen || defaultPanelOpen) setWorkOpen(true);
  }, [defaultWorkOpen, defaultPanelOpen]);
  useEffect(() => {
    if (!workTitle) return;
    area.open(workTitle);
    setWorkOpen(true);
  }, [workTitle]);
  useEffect(() => {
    if (workContent || workTitle || defaultWorkOpen || defaultPanelOpen) return;
    setWorkOpen(false);
  }, [defaultPanelOpen, defaultWorkOpen, workContent, workTitle]);

  const resolvedLayout = layout ?? variant;
  const shell =
    resolvedLayout === 'flat' || variant === 'flat'
      ? 'bg-slate-100'
      : variant === 'floating'
        ? 'bg-slate-200 p-3'
        : variant === 'island'
          ? 'bg-white p-3'
          : 'bg-slate-50';
  const sidebar =
    variant === 'floating'
      ? 'rounded-2xl bg-white shadow-md'
      : variant === 'island'
        ? 'rounded-2xl bg-slate-100'
        : variant === 'flat' || resolvedLayout === 'flat'
          ? 'bg-slate-200'
          : 'border-r bg-white';

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (document.getElementById('chat-search')) return;
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openTab = (name: string, from?: string) => {
    area.open(name, from);
    setWorkOpen(true);
    setLive(`Opened ${name}`);
  };

  const closeTab = (name: string) => {
    const neighbour = area.close(name);
    if (!neighbour) {
      setWorkOpen(false);
      area.resetTabs();
      openButtonRef.current?.querySelector('button')?.focus();
      setLive('Work area closed');
      return;
    }
    tabRefs.current[neighbour]?.focus();
    setLive(`Closed ${name}`);
  };

  const openArtifact = (name: string, from?: string) => openTab(name, from);

  const applyChatAction = (chat: ShellChat, action: string) => {
    if (action === 'Pin') setChatRows((current) => current.map((item) => (item.id === chat.id ? { ...item, pinned: !item.pinned } : item)));
    if (action === 'Unread') setChatRows((current) => current.map((item) => (item.id === chat.id ? { ...item, unread: !item.unread } : item)));
    if (action === 'Rename') setChatRows((current) => current.map((item) => (item.id === chat.id ? { ...item, title: `${item.title} renamed` } : item)));
    if (action === 'Project') setChatRows((current) => current.map((item) => (item.id === chat.id ? { ...item, folder: projects[0] } : item)));
    if (action === 'Section') setChatRows((current) => current.map((item) => (item.id === chat.id ? { ...item, section: item.section ? undefined : 'Later' } : item)));
    if (action === 'Share') setLive(`Shared ${chat.title}`);
    if (action === 'Copy') {
      void navigator.clipboard?.writeText(chat.title);
      setLive(`Copied ${chat.title}`);
    }
    if (action === 'New window') setLive(`Opened ${chat.title} in a new window`);
    if (action === 'Archive') setChatRows((current) => current.filter((item) => item.id !== chat.id));
    setChatMenu(null);
    setLive((current) => current || `${action} ${chat.title}`);
  };

  const tabList = tabs.length ? tabs : ['New tab'];
  const currentArtifact = artifacts[tab];

  const resizeWork = (next: number) => setWorkWidth(Math.min(workMax, Math.max(workMin, next)));
  const resizeSidebar = (next: number) => setSidebarWidth(Math.min(sidebarMax, Math.max(sidebarMin, next)));

  const workPanel = useMemo(() => {
    if (currentArtifact) {
      return <ArtifactView artifact={currentArtifact} onChange={area.setArtifact} onOpenFile={openArtifact} onLive={setLive} />;
    }
    if (workContent && (tab === panelName || tab === 'Details' || tab === workTitle || tab === 'Workspace')) return workContent;
    return <NewTabPanel onOpen={openArtifact} />;
  }, [area, currentArtifact, panelName, tab, workContent, workTitle]);

  return (
    <WorkAreaContext.Provider value={area}>
    <div
      data-shell={layout ?? variant}
      className={cn(
        'ui-as relative flex min-h-[640px] flex-col overflow-hidden rounded-xl border text-[var(--ui-as-fg)] motion-reduce:transition-none md:flex-row',
        shell,
        className,
      )}
      style={{
        ['--ui-as-bg' as string]: 'rgb(248 250 252)',
        ['--ui-as-fg' as string]: 'rgb(15 23 42)',
        ['--ui-as-panel' as string]: 'rgb(255 255 255)',
        ['--ui-as-border' as string]: 'rgb(226 232 240)',
      }}
    >
      <nav
        aria-label="Workspace"
        className={cn(
          'relative flex shrink-0 flex-col gap-2 p-3',
          sidebar,
          collapsed ? 'md:w-16' : 'md:w-[var(--sidebar-width)]',
          narrow && 'absolute inset-y-0 left-0 z-30 w-[min(20rem,90vw)] shadow-lg',
          narrow && !sidebarDrawer && '-translate-x-full',
        )}
        style={{ ['--sidebar-width' as string]: `${sidebarWidth}px` }}
        hidden={narrow && !sidebarDrawer}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-semibold text-white">{workspace.slice(0, 1)}</span>
            <strong className="truncate text-sm">{collapsed ? workspace.slice(0, 1) : workspace}</strong>
          </span>
          <Button variant="ghost" size="sm" aria-expanded={narrow ? sidebarDrawer : !collapsed} aria-label={narrow ? 'Close sidebar' : collapsed ? 'Open sidebar' : 'Collapse sidebar'} onClick={() => { if (narrow) setSidebarDrawer(false); else setCollapsed((value) => !value); }}>
            {narrow || collapsed ? '›' : '‹'}
          </Button>
        </div>
        {collapsed ? null : (
          <button type="button" className="flex h-8 items-center justify-between rounded-md border px-2 text-left text-xs text-slate-500" onClick={() => setSearchOpen(true)}>
            Search…
            <kbd className="text-[10px]">⌘K</kbd>
          </button>
        )}
        <ul className={cn('space-y-1', collapsed && 'hidden md:block')}>
          {nav.map((item) => (
            <li key={item}>
              <button
                type="button"
                aria-current={item === active ? 'page' : undefined}
                title={collapsed ? item : undefined}
                className={cn('w-full rounded-md px-2 py-1.5 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', item === active ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-100')}
                onClick={() => onNavigate?.(item)}
              >
                {collapsed ? item.slice(0, 1) : item}
              </button>
            </li>
          ))}
        </ul>
        {collapsed ? null : (
          <div>
            <p className="px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Projects</p>
            <ul className="mt-1 space-y-1">
              {projects.map((project) => (
                <li
                  key={project}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    if (!dragChat) return;
                    setChatRows((current) => current.map((chat) => (chat.id === dragChat ? { ...chat, folder: project } : chat)));
                    setDragChat(null);
                  }}
                >
                  <button
                    type="button"
                    className="w-full rounded-md px-2 py-1 text-left text-sm hover:bg-slate-100"
                    aria-expanded={chatRows.length ? openFolders[project] !== false : undefined}
                    onClick={() => {
                      if (chatRows.length) setOpenFolders((current) => ({ ...current, [project]: current[project] === false }));
                      onNavigate?.(project);
                    }}
                  >
                    {project}
                  </button>
                  {chatRows.length && openFolders[project] !== false ? chatRows.filter((chat) => chat.folder === project).map((chat) => (
                    <ChatRow
                      key={chat.id}
                      chat={chat}
                      menuOpen={chatMenu === chat.id}
                      onOpen={() => { onOpenChat?.(chat); onNavigate?.(chat.title); }}
                      onMenu={() => setChatMenu((current) => (current === chat.id ? null : chat.id))}
                      onPin={() => setChatRows((current) => current.map((item) => (item.id === chat.id ? { ...item, pinned: !item.pinned } : item)))}
                      onAction={(action) => applyChatAction(chat, action)}
                      onDrag={() => setDragChat(chat.id)}
                    />
                  )) : null}
                </li>
              ))}
            </ul>
            {chatRows.some((chat) => chat.pinned) ? (
              <div className="mt-2">
                <p className="px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Pinned</p>
                {chatRows.filter((chat) => chat.pinned).map((chat) => (
                  <ChatRow
                    key={chat.id}
                    chat={chat}
                    menuOpen={chatMenu === chat.id}
                    onOpen={() => { onOpenChat?.(chat); onNavigate?.(chat.title); }}
                    onMenu={() => setChatMenu((current) => (current === chat.id ? null : chat.id))}
                    onPin={() => setChatRows((current) => current.map((item) => (item.id === chat.id ? { ...item, pinned: !item.pinned } : item)))}
                    onAction={(action) => applyChatAction(chat, action)}
                    onDrag={() => setDragChat(chat.id)}
                  />
                ))}
              </div>
            ) : null}
            {chatRows.some((chat) => !chat.folder && !chat.pinned) ? (
              <div className="mt-2">
                <p className="px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Chats</p>
                {chatRows.filter((chat) => !chat.folder && !chat.pinned).map((chat) => (
                  <ChatRow
                    key={chat.id}
                    chat={chat}
                    menuOpen={chatMenu === chat.id}
                    onOpen={() => { onOpenChat?.(chat); onNavigate?.(chat.title); }}
                    onMenu={() => setChatMenu((current) => (current === chat.id ? null : chat.id))}
                    onPin={() => setChatRows((current) => current.map((item) => (item.id === chat.id ? { ...item, pinned: !item.pinned } : item)))}
                    onAction={(action) => applyChatAction(chat, action)}
                    onDrag={() => setDragChat(chat.id)}
                  />
                ))}
              </div>
            ) : null}
          </div>
        )}
        {collapsed || !sideCards ? null : (
          <div className="space-y-2">
            <section className="rounded-xl border bg-slate-50 p-2 text-xs">
              <p className="font-semibold">New in affectui</p>
              <p className="mt-1 text-slate-500">Shared folders · Full changelog</p>
            </section>
            <section className="rounded-xl border bg-slate-50 p-2 text-xs">
              <p className="font-semibold">Getting started</p>
              <p className="mt-1 text-slate-500">13% done · Great start!</p>
            </section>
          </div>
        )}
        <div className="relative mt-auto">
          <button type="button" className="flex w-full items-center gap-2 truncate text-left text-xs text-slate-500" aria-expanded={accountOpen} onClick={() => setAccountOpen((value) => !value)}>
            <Avatar name={user.name} size={22} />
            {collapsed ? null : (
              <span>
                <span className="block">{user.name}</span>
                {user.email ? <span className="block text-[10px]">{user.email}</span> : null}
              </span>
            )}
          </button>
          {accountOpen ? (
            <div role="menu" aria-label="Account" className="absolute bottom-10 left-0 z-10 w-48 rounded-xl border bg-white p-1 text-sm shadow-md">
              <p className="px-2 py-1 text-xs text-slate-500">{user.name}{user.email ? ` · ${user.email}` : ''}</p>
              {ACCOUNT_ITEMS.map((item) => (
                <button key={item} type="button" role="menuitem" className="block w-full rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => { onNavigate?.(item); setAccountOpen(false); }}>
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        {collapsed ? null : (
          <button
            type="button"
            role="separator"
            aria-label="Resize sidebar"
            aria-orientation="vertical"
            aria-valuemin={sidebarMin}
            aria-valuemax={sidebarMax}
            aria-valuenow={sidebarWidth}
            className="absolute inset-y-0 right-0 hidden w-1.5 cursor-col-resize md:block"
            onDoubleClick={() => setSidebarWidth(sidebarDefault)}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 24 : 8;
              if (event.key === 'ArrowLeft') { event.preventDefault(); resizeSidebar(sidebarWidth - step); }
              if (event.key === 'ArrowRight') { event.preventDefault(); resizeSidebar(sidebarWidth + step); }
              if (event.key === 'Home') { event.preventDefault(); resizeSidebar(sidebarMin); }
              if (event.key === 'End') { event.preventDefault(); resizeSidebar(sidebarMax); }
            }}
            onPointerDown={(event) => {
              const startX = event.clientX;
              const startWidth = sidebarWidth;
              const move = (next: PointerEvent) => resizeSidebar(startWidth + (next.clientX - startX));
              const stop = () => {
                window.removeEventListener('pointermove', move);
                window.removeEventListener('pointerup', stop);
              };
              window.addEventListener('pointermove', move);
              window.addEventListener('pointerup', stop);
            }}
          />
        )}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        {header === false ? null : (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-4 py-3 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            {narrow ? (
              <button type="button" className="rounded-md border px-2 py-1 text-xs" aria-expanded={sidebarDrawer} onClick={() => { setSidebarDrawer(true); setWorkOpen(false); }}>
                Open sidebar
              </button>
            ) : null}
            {header ? (
              <>
                <button type="button" className="rounded-md border px-2 py-1 text-xs" onClick={() => setSearchOpen(true)}>Search…</button>
                <h1 className="text-base font-semibold">{header.title}</h1>
              </>
            ) : (
              <h1 className="text-base font-semibold">{title}</h1>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {header?.actions ?? actions}
            {header ? <span className="text-xs text-slate-500">{workOpen ? tab : panelName}</span> : null}
            <span ref={openButtonRef}>
              <Button
                variant="secondary"
                size="sm"
                aria-expanded={workOpen}
                onClick={() => {
                  setWorkOpen((value) => !value);
                  setSidebarDrawer(false);
                  if (!tabs.length) openTab('New tab');
                }}
              >
                {workOpen ? 'Hide work area' : 'Show work area'}
              </Button>
            </span>
          </div>
        </header>
        )}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <main className="min-w-0 flex-1 overflow-auto p-4">{children}</main>
          {workOpen ? (
            <aside
              aria-label="Work area"
              className={cn(
                'relative w-full min-w-0 shrink-0 overflow-auto border-t bg-white dark:bg-slate-900 md:w-[var(--work-width)] md:border-l md:border-t-0',
                narrow && 'max-h-[50vh] w-full',
              )}
              style={{ ['--work-width' as string]: `${workWidth}px` }}
            >
              <button
                type="button"
                role="separator"
                aria-label="Resize work area"
                aria-orientation="vertical"
                aria-valuemin={workMin}
                aria-valuemax={workMax}
                aria-valuenow={workWidth}
                className="absolute inset-y-0 left-0 hidden w-1.5 cursor-col-resize bg-transparent hover:bg-blue-200 md:block"
                onDoubleClick={() => setWorkWidth(workDefault)}
                onKeyDown={(event) => {
                  const step = event.shiftKey ? 24 : 8;
                  if (event.key === 'ArrowLeft') { event.preventDefault(); resizeWork(workWidth + step); }
                  if (event.key === 'ArrowRight') { event.preventDefault(); resizeWork(workWidth - step); }
                  if (event.key === 'Home') { event.preventDefault(); resizeWork(workMin); }
                  if (event.key === 'End') { event.preventDefault(); resizeWork(workMax); }
                }}
                onPointerDown={(event) => {
                  const startX = event.clientX;
                  const startWidth = workWidth;
                  const move = (next: PointerEvent) => resizeWork(startWidth - (next.clientX - startX));
                  const stop = () => {
                    window.removeEventListener('pointermove', move);
                    window.removeEventListener('pointerup', stop);
                  };
                  window.addEventListener('pointermove', move);
                  window.addEventListener('pointerup', stop);
                }}
              />
              <div className="flex items-center gap-1 overflow-x-auto border-b px-2 py-1 md:pl-3">
                <div
                  role="tablist"
                  aria-label={panelName}
                  className="flex items-center gap-1"
                  onKeyDown={(event) => {
                    const index = tabList.indexOf(tab);
                    if (event.key === 'ArrowRight') {
                      event.preventDefault();
                      const next = tabList[(index + 1) % tabList.length];
                      area.show(next);
                      tabRefs.current[next]?.focus();
                    }
                    if (event.key === 'ArrowLeft') {
                      event.preventDefault();
                      const next = tabList[(index - 1 + tabList.length) % tabList.length];
                      area.show(next);
                      tabRefs.current[next]?.focus();
                    }
                    if (event.key === 'Home') {
                      event.preventDefault();
                      area.show(tabList[0]);
                      tabRefs.current[tabList[0]]?.focus();
                    }
                    if (event.key === 'End') {
                      event.preventDefault();
                      const last = tabList[tabList.length - 1];
                      area.show(last);
                      tabRefs.current[last]?.focus();
                    }
                    if (event.key === 'Delete' || event.key === 'Backspace') {
                      event.preventDefault();
                      closeTab(tab);
                    }
                  }}
                >
                  {tabList.map((item) => (
                    <button
                      key={item}
                      ref={(node) => { tabRefs.current[item] = node; }}
                      type="button"
                      role="tab"
                      aria-selected={tab === item}
                      tabIndex={tab === item ? 0 : -1}
                      className={cn('max-w-[9.75rem] min-w-[5.75rem] truncate rounded-md px-2 py-1 text-xs', tab === item && 'bg-blue-50 text-blue-700')}
                      onClick={() => area.show(item)}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        area.show(item);
                        setTabMenu({ x: event.clientX, y: event.clientY });
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'F10' && event.shiftKey) {
                          event.preventDefault();
                          setTabMenu({ x: 24, y: 24 });
                        }
                      }}
                    >
                      {item === panelName && panelHeading ? panelHeading : item}
                    </button>
                  ))}
                </div>
                <button
                  ref={newTabRef}
                  type="button"
                  className="px-2 text-xs"
                  aria-label="New tab"
                  onClick={() => {
                    const name = tabList.includes('New tab') ? `Tab ${tabList.length + 1}` : 'New tab';
                    openTab(name);
                    window.setTimeout(() => tabRefs.current[name]?.focus(), 0);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      const name = tabList.includes('New tab') ? `Tab ${tabList.length + 1}` : 'New tab';
                      openTab(name);
                      window.setTimeout(() => tabRefs.current[name]?.focus(), 0);
                    }
                  }}
                >
                  +
                </button>
                {tabList.length ? (
                  <button
                    type="button"
                    className="ml-auto px-2 text-xs"
                    aria-label={`Close ${tab}`}
                    onClick={() => closeTab(tab)}
                  >
                    ×
                  </button>
                ) : null}
              </div>
              <div role="tabpanel" aria-label={tab} className="p-3">
                {workPanel}
              </div>
              {tabMenu ? (
                <div role="menu" aria-label="Tab actions" className="absolute z-20 rounded-xl border bg-white p-1 text-sm shadow-md" style={{ left: 12, top: 40 }}>
                  {[
                    { label: 'Close', run: () => closeTab(tab) },
                    { label: 'Close others', run: () => { tabList.filter((item) => item !== tab).forEach((item) => closeTab(item)); } },
                    { label: 'Close tabs to the right', run: () => { tabList.slice(tabList.indexOf(tab) + 1).forEach((item) => closeTab(item)); } },
                    { label: 'Close all', run: () => { [...tabList].forEach((item) => closeTab(item)); } },
                  ].map((item) => (
                    <button key={item.label} type="button" role="menuitem" className="block w-full rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => { item.run(); setTabMenu(null); }}>
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </aside>
          ) : null}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{live}</p>
      {tabMenu ? <button type="button" className="fixed inset-0 z-10 cursor-default" aria-label="Dismiss tab menu" onClick={() => setTabMenu(null)} /> : null}
      {searchOpen ? (
        <div className="fixed inset-0 z-40 grid place-items-start bg-black/30 p-8" onMouseDown={() => setSearchOpen(false)}>
          <div role="dialog" aria-label="Search workspace" className="mx-auto w-full max-w-lg rounded-2xl border bg-white p-3 shadow-lg" onMouseDown={(event) => event.stopPropagation()}>
            <input aria-label="Search workspace" className="h-9 w-full rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} autoFocus />
            <ul className="mt-2 space-y-1 text-sm">
              {[...nav, ...projects].filter((item) => item.toLowerCase().includes(query.toLowerCase())).map((item) => (
                <li key={item}>
                  <button type="button" className="w-full rounded-md px-2 py-1 text-left hover:bg-slate-50" onClick={() => { onNavigate?.(item); setSearchOpen(false); }}>{item}</button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
    </WorkAreaContext.Provider>
  );
}

export function SettingsFrame({
  title,
  active,
  onNavigate,
  children,
  className,
  user,
}: ScreenBaseProps & { title: string; active: string; children: ReactNode }) {
  const pages = ['General', 'Profile', 'Preferences', 'Models', 'Notifications', 'Privacy', 'Security', 'Teams', 'Billing'];
  return (
    <ScreenFrame title={title} active="Settings" onNavigate={onNavigate} user={user} className={className} nav={['Back to app', 'Settings']}>
      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
        <nav aria-label="Settings">
          <ul className="space-y-1">
            {pages.map((page) => (
              <li key={page}>
                <button
                  type="button"
                  aria-current={page === active ? 'page' : undefined}
                  className={cn('w-full rounded-md px-2 py-1.5 text-left text-sm', page === active ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-100')}
                  onClick={() => onNavigate?.(page)}
                >
                  {page}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div>{children}</div>
      </div>
    </ScreenFrame>
  );
}
