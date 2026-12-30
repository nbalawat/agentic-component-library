import { FormEvent, useState } from 'react';
import { BillingSchedule } from '../components/library/billing-schedule';
import { ModelPicker } from '../components/library/model-picker';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { TextField } from '../components/library/text-field';
import { ScreenLoading, SettingsFrame } from './frame';
import { workspace as defaultWorkspace } from './fixtures';
import type { ScreenBaseProps } from './types';

export function SettingsGeneralScreen({
  workspace: workspaceData = defaultWorkspace,
  user,
  loading,
  onSave,
  onDelete,
  onNavigate,
  className,
}: Omit<ScreenBaseProps, 'workspace'> & {
  workspace?: { name: string; slug: string; context: string; icon?: string };
  onSave?: (workspace: { name: string; slug: string; context: string }) => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(workspaceData.name);
  const [slug, setSlug] = useState(workspaceData.slug);
  const [context, setContext] = useState(workspaceData.context);
  const [confirm, setConfirm] = useState('');
  const [saved, setSaved] = useState('');
  if (loading) {
    return (
      <SettingsFrame title="General" active="General" user={user} onNavigate={onNavigate} className={className}>
        <ScreenLoading label="Loading workspace" />
      </SettingsFrame>
    );
  }
  const save = (event?: FormEvent) => {
    event?.preventDefault();
    onSave?.({ name, slug, context });
    setSaved('Workspace saved');
  };
  return (
    <SettingsFrame title="General" active="General" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-4 text-sm text-slate-500">Set up the basics of your workspace.</p>
      <form className="space-y-4" onSubmit={save}>
        <div className="flex items-center gap-3 rounded-2xl border bg-white p-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-lg font-semibold text-white">{name.slice(0, 1)}</span>
          <div>
            <p className="text-sm font-medium">Workspace icon</p>
            <p className="text-xs text-slate-500">Square, PNG or JPEG, up to 512 KB</p>
          </div>
        </div>
        <TextField label="Workspace name" value={name} onChange={(event) => setName(event.target.value)} onBlur={() => save()} />
        <p className="-mt-3 text-xs text-slate-500">Shown in the sidebar and in invites</p>
        <label className="grid gap-1 text-sm">
          Workspace URL
          <span className="flex overflow-hidden rounded-md border">
            <span className="bg-slate-50 px-3 py-2 text-slate-500">app.workspace.ai/</span>
            <input aria-label="Address" className="h-9 min-w-0 flex-1 px-2" value={slug} onChange={(event) => setSlug(event.target.value)} onBlur={() => save()} />
          </span>
        </label>
        <p className="-mt-3 text-xs text-slate-500">Changing it breaks links people have saved</p>
        <label className="grid gap-1 text-sm">
          Company context
          <textarea className="min-h-24 rounded-md border p-3 text-sm" value={context} onChange={(event) => setContext(event.target.value)} onBlur={() => save()} />
        </label>
        <p className="text-xs text-slate-500">{context.length}/2,000 · Added to every chat in this workspace</p>
        <Button type="submit">Save workspace</Button>
        {saved ? <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{saved}</p> : null}
      </form>
      <section className="mt-6 rounded-2xl border border-red-200 bg-red-50/40 p-4">
        <h2 className="font-medium">Danger zone</h2>
        <p className="mt-1 text-sm text-slate-500">All chats, files and agents of {name} go for good, for every member.</p>
        <TextField label="Type the workspace name to delete" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
        <Button className="mt-2" variant="destructive" disabled={confirm !== name} onClick={onDelete}>Delete workspace</Button>
      </section>
    </SettingsFrame>
  );
}

export function SettingsProfileScreen({
  profile = { name: 'Alex Morgan', role: 'Admin', email: 'alex@acme.example' },
  user,
  loading,
  onSave,
  onNavigate,
  className,
}: ScreenBaseProps & { profile?: { name: string; role: string; email: string }; onSave?: (profile: { name: string; role: string; email: string }) => void }) {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [email, setEmail] = useState(profile.email);
  const [timezone, setTimezone] = useState('America/New_York');
  const [weekStart, setWeekStart] = useState('Monday');
  const [context, setContext] = useState('I review board memos on Friday.');
  const [saved, setSaved] = useState('');
  if (loading) return <SettingsFrame title="Profile" active="Profile" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Profile" active="Profile" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-3 text-sm text-slate-500">Manage your personal details</p>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSave?.({ name, role, email });
          setSaved('Profile saved');
        }}
      >
        <div className="flex items-center gap-3 rounded-2xl border bg-white p-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">{name.slice(0, 1)}</span>
          <div>
            <p className="text-sm font-medium">Picture</p>
            <p className="text-xs text-slate-500">Shown on comments and invites</p>
          </div>
        </div>
        <TextField label="Name" value={name} onChange={(event) => setName(event.target.value)} />
        <TextField label="Role" value={role} onChange={(event) => setRole(event.target.value)} />
        <TextField label="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <label className="grid gap-1 text-sm">
          Time zone
          <select className="h-9 rounded-md border px-2" value={timezone} onChange={(event) => setTimezone(event.target.value)}>
            <option>America/New_York</option>
            <option>Europe/London</option>
            <option>Asia/Tokyo</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Week starts on
          <select className="h-9 rounded-md border px-2" value={weekStart} onChange={(event) => setWeekStart(event.target.value)}>
            <option>Monday</option>
            <option>Sunday</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Personal context
          <textarea className="min-h-20 rounded-md border p-3 text-sm" value={context} onChange={(event) => setContext(event.target.value)} />
        </label>
        <p className="text-xs text-slate-500">The assistant reads this in every chat you start.</p>
        <p className="text-sm">Password · last changed 3 months ago</p>
        <Button type="submit">Save profile</Button>
        {saved ? <p role="status">{saved}</p> : null}
      </form>
    </SettingsFrame>
  );
}

export function SettingsPreferencesScreen({
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [instructions, setInstructions] = useState('Prefer short answers.');
  const [paused, setPaused] = useState(false);
  const [language, setLanguage] = useState('English');
  const [theme, setTheme] = useState('System');
  const [tools, setTools] = useState(['Web search', 'Code']);
  const [memories, setMemories] = useState(['Prefers Friday reviews', 'Priya reviews pricing']);
  if (loading) return <SettingsFrame title="Preferences" active="Preferences" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Preferences" active="Preferences" user={user} onNavigate={onNavigate} className={className}>
      <p className="text-sm font-medium">Default model</p>
      <ModelPicker models={[{ id: 'auto', name: 'Auto' }, { id: 'opus', name: 'Opus' }]} />
      <p className="mt-1 text-xs text-slate-500">Auto picks a chat model from the ones this workspace allows.</p>
      <label className="mt-3 grid gap-1 text-sm">
        Language
        <select className="h-9 rounded-md border px-2" value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option>English</option>
          <option>German</option>
        </select>
      </label>
      <fieldset className="mt-3">
        <legend className="text-sm font-medium">Appearance</legend>
        <div className="mt-2 flex gap-2">
          {['System', 'Light', 'Dark'].map((item) => (
            <label key={item} className="flex items-center gap-1 text-sm">
              <input type="radio" name="theme" checked={theme === item} onChange={() => setTheme(item)} />
              {item}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-3">
        <legend className="text-sm font-medium">Chat tools</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {['Web search', 'Code', 'Files'].map((item) => (
            <button
              key={item}
              type="button"
              role="checkbox"
              aria-checked={tools.includes(item)}
              className={`rounded-lg border px-3 py-1 text-sm ${tools.includes(item) ? 'bg-blue-50' : ''}`}
              onClick={() => setTools((rows) => (rows.includes(item) ? rows.filter((value) => value !== item) : [...rows, item]))}
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
        <span>Custom instructions</span>
        <Switch label="Pause custom instructions" checked={!paused} onCheckedChange={(checked) => setPaused(!checked)} />
      </div>
      <label className="mt-3 grid gap-1 text-sm">
        Custom instructions
        <textarea className="min-h-24 rounded-md border p-3 text-sm" value={instructions} disabled={paused} onChange={(event) => setInstructions(event.target.value)} />
      </label>
      <section className="mt-4">
        <h2 className="text-sm font-semibold">Memories</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {memories.map((item) => (
            <li key={item} className="flex items-center justify-between rounded-lg border px-3 py-2">
              {item}
              <Button size="sm" variant="ghost" onClick={() => setMemories((rows) => rows.filter((value) => value !== item))}>Forget {item}</Button>
            </li>
          ))}
        </ul>
      </section>
    </SettingsFrame>
  );
}

export function SettingsModelsScreen({
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [opus, setOpus] = useState(true);
  const [sonnet, setSonnet] = useState(true);
  const [image, setImage] = useState(true);
  const [query, setQuery] = useState('');
  const [openAI, setOpenAI] = useState(true);
  const [keyName, setKeyName] = useState('');
  const [keys, setKeys] = useState([{ provider: 'OpenAI', masked: 'sk-…42', added: '12 days ago' }]);
  if (loading) return <SettingsFrame title="Models" active="Models" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Models" active="Models" user={user} onNavigate={onNavigate} className={className}>
      <div className="grid gap-3 md:grid-cols-2">
        <p className="text-sm font-medium">Chat model</p>
        <ModelPicker models={[{ id: 'auto', name: 'Auto' }, { id: 'opus', name: 'Opus' }, { id: 'sonnet', name: 'Sonnet' }]} />
        <label className="grid gap-1 text-sm">
          Default image model
          <select className="h-9 rounded-md border px-2" defaultValue="gpt-image">
            <option value="gpt-image">GPT Image</option>
            <option value="flux">Flux</option>
          </select>
        </label>
      </div>
      <p className="mt-1 text-xs text-slate-500">Auto uses the chat models that stay on below.</p>
      <input aria-label="Search models" className="mt-4 h-9 w-full rounded-md border px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
      <section className="mt-3 rounded-2xl border bg-white">
        <button type="button" aria-expanded={openAI} className="flex w-full items-center justify-between px-3 py-2 text-sm font-semibold" onClick={() => setOpenAI((value) => !value)}>
          OpenAI · Global
        </button>
        {openAI || query ? (
          <div className="space-y-2 border-t p-3">
            {[
              { name: 'Opus', on: opus, set: setOpus, label: 'Enable Opus' },
              { name: 'Sonnet', on: sonnet, set: setSonnet, label: 'Enable Sonnet' },
              { name: 'GPT Image', on: image, set: setImage, label: 'Enable GPT Image' },
            ]
              .filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))
              .map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg border p-3">
                  <span>{item.name}</span>
                  <Switch label={item.label} checked={item.on} onCheckedChange={item.set} />
                </div>
              ))}
          </div>
        ) : null}
      </section>
      <section className="mt-4 rounded-2xl border p-4">
        <h2 className="text-sm font-semibold">Your API keys</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {keys.map((item) => <li key={item.masked}>{item.provider} · {item.masked} · {item.added}</li>)}
        </ul>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!keyName.trim()) return;
            setKeys((rows) => [...rows, { provider: 'Custom', masked: `${keyName.slice(0, 3)}…`, added: 'Just now' }]);
            setKeyName('');
          }}
        >
          <input aria-label="API key" type="password" className="h-9 flex-1 rounded-md border px-2 text-sm" value={keyName} onChange={(event) => setKeyName(event.target.value)} />
          <Button type="submit" size="sm">Add key</Button>
        </form>
      </section>
    </SettingsFrame>
  );
}

export function SettingsNotificationsScreen({
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [digest, setDigest] = useState(true);
  const [time, setTime] = useState('08:00');
  const [quiet, setQuiet] = useState(true);
  const [rows, setRows] = useState([
    { type: 'Approvals', channel: 'Email and inbox' },
    { type: 'Run finished', channel: 'Inbox only' },
    { type: 'Mentions', channel: 'Email' },
  ]);
  if (loading) return <SettingsFrame title="Notifications" active="Notifications" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Notifications" active="Notifications" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-3 text-sm text-slate-500">Choose what you hear</p>
      <div className="flex items-center justify-between rounded-lg border p-3">
        <span>Daily digest</span>
        <Switch label="Daily digest" checked={digest} onCheckedChange={setDigest} />
      </div>
      {digest ? (
        <label className="mt-3 grid gap-1 text-sm">
          Digest time
          <input aria-label="Digest time" type="time" className="h-9 rounded-md border px-2" value={time} onChange={(event) => setTime(event.target.value)} />
        </label>
      ) : null}
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">Notification types</caption>
        <thead><tr><th className="py-2">Type</th><th className="py-2">Delivery</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.type} className="border-t">
              <td className="py-2">{row.type}</td>
              <td className="py-2">
                <select
                  aria-label={`Where to send ${row.type}`}
                  className="h-8 rounded-md border px-2"
                  value={row.channel}
                  onChange={(event) => setRows((current) => current.map((item) => (item.type === row.type ? { ...item, channel: event.target.value } : item)))}
                >
                  {['Email and inbox', 'Email', 'Mobile', 'Inbox only'].map((item) => <option key={item}>{item}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 flex items-center justify-between rounded-lg border p-3">
        <span>Quiet hours · 22:00 to 07:00</span>
        <Switch label="Quiet hours" checked={quiet} onCheckedChange={setQuiet} />
      </div>
    </SettingsFrame>
  );
}

export function SettingsPrivacyScreen({
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [training, setTraining] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [sessions, setSessions] = useState([
    { id: 'this', name: 'This browser', meta: 'New York · now', current: true },
    { id: 'phone', name: 'iPhone', meta: 'London · yesterday', current: false },
  ]);
  const [shares, setShares] = useState([{ id: 's1', title: 'Board memo', views: 4 }]);
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState('');
  if (loading) return <SettingsFrame title="Privacy" active="Privacy" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Privacy" active="Privacy" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-3 text-sm text-slate-500">Data and cookies</p>
      <div className="flex items-center justify-between rounded-lg border p-3">
        <span>Product analytics</span>
        <Switch label="Product analytics" checked={analytics} onCheckedChange={setAnalytics} />
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
        <span>Train on chats</span>
        <Switch label="Train on chats" checked={training} onCheckedChange={setTraining} />
      </div>
      <section className="mt-4">
        <h2 className="text-sm font-semibold">Active sessions</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {sessions.map((session) => (
            <li key={session.id} className="flex items-center justify-between rounded-lg border px-3 py-2">
              <span>{session.name} · {session.meta}</span>
              {session.current ? <span className="text-xs text-slate-500">This device</span> : <Button size="sm" variant="secondary" onClick={() => setSessions((rows) => rows.filter((item) => item.id !== session.id))}>Sign out</Button>}
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-4">
        <h2 className="text-sm font-semibold">Shared chats</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {shares.map((share) => (
            <li key={share.id} className="flex items-center justify-between rounded-lg border px-3 py-2">
              {share.title} · {share.views} views
              <Button size="sm" variant="secondary" onClick={() => setShares((rows) => rows.filter((item) => item.id !== share.id))}>Stop sharing {share.title}</Button>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-6 rounded-2xl border border-red-200 p-4">
        <h2 className="font-medium">Danger zone</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setNote('Export started')}>Export every chat</Button>
          <Button size="sm" variant="destructive" onClick={() => setConfirm(true)}>Delete every chat</Button>
        </div>
        {confirm ? (
          <div className="mt-3 rounded-lg border bg-white p-3 text-sm">
            <p>Delete every chat and file in this account?</p>
            <div className="mt-2 flex gap-2">
              <Button size="sm" variant="destructive" onClick={() => { setConfirm(false); setNote('Chats deleted'); }}>Delete</Button>
              <Button size="sm" variant="secondary" onClick={() => setConfirm(false)}>Keep chats</Button>
            </div>
          </div>
        ) : null}
        {note ? <p className="mt-2 text-sm" role="status">{note}</p> : null}
      </section>
    </SettingsFrame>
  );
}

export function SettingsSecurityScreen({
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [sso, setSso] = useState(true);
  const [twoStep, setTwoStep] = useState(true);
  const [domains, setDomains] = useState([{ name: 'acme.example', verified: true }]);
  const [draft, setDraft] = useState('');
  const [ranges, setRanges] = useState(['203.0.113.0/24']);
  const [range, setRange] = useState('');
  const [signedOut, setSignedOut] = useState(false);
  if (loading) return <SettingsFrame title="Security" active="Security" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Security" active="Security" user={user} onNavigate={onNavigate} className={className}>
      <section>
        <h2 className="text-sm font-semibold">Email domains</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {domains.map((domain) => (
            <li key={domain.name} className="flex items-center justify-between rounded-lg border px-3 py-2">
              {domain.name}
              <span>{domain.verified ? 'Verified' : 'Waiting for the TXT record'}</span>
            </li>
          ))}
        </ul>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            setDomains((rows) => [...rows, { name: draft.trim(), verified: false }]);
            setDraft('');
          }}
        >
          <input aria-label="Add domain" className="h-9 flex-1 rounded-md border px-2 text-sm" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <Button type="submit" size="sm">Add domain</Button>
        </form>
      </section>
      <div className="mt-4 flex items-center justify-between rounded-lg border p-3">
        <span>Require SSO</span>
        <Switch label="Require SSO" checked={sso} onCheckedChange={setSso} />
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
        <span>Two-step verification</span>
        <Switch label="Two-step verification" checked={twoStep} onCheckedChange={setTwoStep} />
      </div>
      <TextField label="Allowed IP" placeholder="203.0.113.10" />
      <ul className="mt-2 space-y-1 text-sm">{ranges.map((item) => <li key={item}>{item}</li>)}</ul>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!range.trim()) return;
          setRanges((rows) => [...rows, range.trim()]);
          setRange('');
        }}
      >
        <input aria-label="Add IP range" className="h-9 flex-1 rounded-md border px-2 text-sm" value={range} onChange={(event) => setRange(event.target.value)} />
        <Button type="submit" size="sm">Add range</Button>
      </form>
      <section className="mt-6 rounded-2xl border border-red-200 p-4">
        <h2 className="font-medium">Danger zone</h2>
        <Button className="mt-2" variant="destructive" onClick={() => setSignedOut(true)}>Sign everyone out</Button>
        {signedOut ? <p className="mt-2 text-sm" role="status">Every session was signed out.</p> : null}
      </section>
    </SettingsFrame>
  );
}

export function SettingsTeamsScreen({
  members = [
    { id: 'alex', name: 'Alex Morgan', role: 'Admin', plan: 'Team', usage: 0.62 },
    { id: 'priya', name: 'Priya Shah', role: 'Member', plan: 'Team', usage: 0.41 },
    { id: 'jamie', name: 'Jamie Cole', role: 'Member', plan: 'Team', usage: 0.18 },
  ],
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps & { members?: { id: string; name: string; role: string; plan?: string; usage?: number }[] }) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('All roles');
  const [tab, setTab] = useState<'Members' | 'Teams'>('Members');
  const [invite, setInvite] = useState('');
  const [roster, setRoster] = useState(members);
  const [note, setNote] = useState('');
  const visible = roster.filter((member) => member.name.toLowerCase().includes(query.toLowerCase()) && (role === 'All roles' || member.role === role));
  if (loading) return <SettingsFrame title="Teams" active="Teams" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Teams" active="Teams" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-3 text-sm text-slate-500">Members & teams</p>
      <div className="mb-3 grid gap-3 md:grid-cols-3 text-sm">
        <p className="rounded-xl border p-3">{roster.length} seats in use</p>
        <p className="rounded-xl border p-3">2 admins</p>
        <p className="rounded-xl border p-3">1 invite waiting</p>
      </div>
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={tab === 'Members' ? 'primary' : 'secondary'} onClick={() => setTab('Members')}>Members</Button>
        <Button size="sm" variant={tab === 'Teams' ? 'primary' : 'secondary'} onClick={() => setTab('Teams')}>Teams</Button>
      </div>
      {tab === 'Members' ? (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            <input aria-label="Search members" className="h-9 rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
            <select aria-label="Role filter" className="h-9 rounded-md border px-2 text-sm" value={role} onChange={(event) => setRole(event.target.value)}>
              {['All roles', 'Admin', 'Member'].map((item) => <option key={item}>{item}</option>)}
            </select>
            <Button size="sm" variant="secondary" onClick={() => setNote('Members exported')}>Export</Button>
          </div>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Members</caption>
            <thead><tr><th>Name</th><th>Role</th><th>Plan</th><th>Usage</th></tr></thead>
            <tbody>
              {visible.map((member) => (
                <tr key={member.id} className="border-t">
                  <td className="py-2">{member.name}{member.id === 'alex' ? ' (You)' : ''}</td>
                  <td className="py-2">
                    <select
                      aria-label={`Role for ${member.name}`}
                      className="h-8 rounded-md border px-2"
                      value={member.role}
                      onChange={(event) => setRoster((rows) => rows.map((item) => (item.id === member.id ? { ...item, role: event.target.value } : item)))}
                    >
                      <option>Admin</option>
                      <option>Member</option>
                    </select>
                  </td>
                  <td className="py-2">{member.plan ?? 'Team'}</td>
                  <td className="py-2">{Math.round((member.usage ?? 0) * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!invite.trim()) return;
              setRoster((rows) => [...rows, { id: invite, name: invite, role: 'Member', plan: 'Team', usage: 0 }]);
              setNote(`Invited ${invite}`);
              setInvite('');
            }}
          >
            <input aria-label="Invite email" className="h-9 flex-1 rounded-md border px-2 text-sm" value={invite} onChange={(event) => setInvite(event.target.value)} />
            <Button type="submit">Invite</Button>
          </form>
        </>
      ) : (
        <ul className="space-y-2 text-sm">
          <li className="rounded-xl border p-3">Board prep · Alex Morgan, Priya Shah</li>
          <li className="rounded-xl border p-3">Support · Jamie Cole</li>
        </ul>
      )}
      {note ? <p className="mt-2 text-sm" role="status">{note}</p> : null}
    </SettingsFrame>
  );
}

export function SettingsBillingScreen({
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [yearly, setYearly] = useState(false);
  const [addon, setAddon] = useState(false);
  const [compare, setCompare] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [note, setNote] = useState('');
  if (loading) return <SettingsFrame title="Billing" active="Billing" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Billing" active="Billing" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-3 text-sm">Pro plan, next bill {yearly ? '$480.00' : '$48.00'}</p>
      <BillingSchedule title="Billing schedule" phase={yearly ? 'yearly' : 'monthly'} />
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <p className="rounded-xl border p-3 text-sm">Seats · 2 of 5</p>
        <p className="rounded-xl border p-3 text-sm">Usage · 62% of the monthly tokens</p>
      </div>
      <div className="mt-4 flex gap-2">
        <Button size="sm" variant={!yearly ? 'primary' : 'secondary'} onClick={() => setYearly(false)}>Monthly</Button>
        <Button size="sm" variant={yearly ? 'primary' : 'secondary'} onClick={() => setYearly(true)}>Yearly</Button>
        <Button size="sm" variant="secondary" aria-expanded={compare} onClick={() => setCompare((value) => !value)}>Compare plans</Button>
      </div>
      {compare ? <p className="mt-2 text-sm">Team is $24 a seat. Business adds SSO and a longer history.</p> : null}
      <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
        <span>Priority support add-on</span>
        <Switch label="Priority support add-on" checked={addon} onCheckedChange={setAddon} />
      </div>
      <section className="mt-4 rounded-2xl border p-4 text-sm">
        <h2 className="font-semibold">Billing details</h2>
        <p className="mt-2">Acme Health · 18 Market Street</p>
        <p>Visa ending 4242</p>
      </section>
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">Invoices</caption>
        <thead><tr><th>Invoice</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>
          <tr className="border-t"><td className="py-2">Nov 2026</td><td>$48.00</td><td>Paid</td></tr>
          <tr className="border-t"><td className="py-2">Oct 2026</td><td>$48.00</td><td>Paid</td></tr>
        </tbody>
      </table>
      <Button className="mt-4" variant="destructive" onClick={() => setCancel(true)}>Cancel plan</Button>
      {cancel ? (
        <div className="mt-3 rounded-lg border p-3 text-sm">
          <p>Cancel at the end of the month?</p>
          <div className="mt-2 flex gap-2">
            <Button size="sm" variant="destructive" onClick={() => { setCancel(false); setNote('Plan cancels at the end of the month'); }}>Cancel plan</Button>
            <Button size="sm" variant="secondary" onClick={() => setCancel(false)}>Keep plan</Button>
          </div>
        </div>
      ) : null}
      {note ? <p className="mt-2 text-sm" role="status">{note}</p> : null}
    </SettingsFrame>
  );
}
