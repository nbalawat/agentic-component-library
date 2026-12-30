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
      <form className="space-y-3" onSubmit={save}>
        <TextField label="Workspace name" value={name} onChange={(event) => setName(event.target.value)} onBlur={() => save()} />
        <TextField label="Address" value={slug} onChange={(event) => setSlug(event.target.value)} onBlur={() => save()} />
        <label className="grid gap-1 text-sm">
          Company context
          <textarea className="min-h-24 rounded-md border p-3 text-sm" value={context} onChange={(event) => setContext(event.target.value)} onBlur={() => save()} />
        </label>
        <Button type="submit">Save workspace</Button>
        {saved ? <p role="status">{saved}</p> : null}
      </form>
      <section className="mt-6 rounded-xl border border-red-200 p-4">
        <h2 className="font-medium">Danger zone</h2>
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
  if (loading) return <SettingsFrame title="Profile" active="Profile" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Profile" active="Profile" user={user} onNavigate={onNavigate} className={className}>
      <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); onSave?.({ ...profile, name }); }}>
        <TextField label="Name" value={name} onChange={(event) => setName(event.target.value)} />
        <TextField label="Role" defaultValue={profile.role} />
        <TextField label="Email" defaultValue={profile.email} />
        <Button type="submit">Save profile</Button>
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
  if (loading) return <SettingsFrame title="Preferences" active="Preferences" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Preferences" active="Preferences" user={user} onNavigate={onNavigate} className={className}>
      <ModelPicker models={[{ id: 'auto', name: 'Auto' }, { id: 'opus', name: 'Opus' }]} />
      <label className="mt-3 grid gap-1 text-sm">
        Custom instructions
        <textarea className="min-h-24 rounded-md border p-3 text-sm" value={instructions} onChange={(event) => setInstructions(event.target.value)} />
      </label>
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
  if (loading) return <SettingsFrame title="Models" active="Models" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Models" active="Models" user={user} onNavigate={onNavigate} className={className}>
      <ModelPicker models={[{ id: 'opus', name: 'Opus' }, { id: 'sonnet', name: 'Sonnet' }]} />
      <div className="mt-4 flex items-center justify-between rounded-lg border p-3">
        <span>Opus</span>
        <Switch label="Enable Opus" checked={opus} onCheckedChange={setOpus} />
      </div>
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
  if (loading) return <SettingsFrame title="Notifications" active="Notifications" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Notifications" active="Notifications" user={user} onNavigate={onNavigate} className={className}>
      <div className="flex items-center justify-between rounded-lg border p-3">
        <span>Daily digest</span>
        <Switch label="Daily digest" checked={digest} onCheckedChange={setDigest} />
      </div>
      <table className="mt-4 w-full text-left text-sm">
        <caption className="sr-only">Notification types</caption>
        <thead><tr><th>Type</th><th>Delivery</th></tr></thead>
        <tbody>
          <tr><td>Approvals</td><td>Email and inbox</td></tr>
          <tr><td>Run finished</td><td>Inbox only</td></tr>
        </tbody>
      </table>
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
  if (loading) return <SettingsFrame title="Privacy" active="Privacy" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Privacy" active="Privacy" user={user} onNavigate={onNavigate} className={className}>
      <div className="flex items-center justify-between rounded-lg border p-3">
        <span>Train on chats</span>
        <Switch label="Train on chats" checked={training} onCheckedChange={setTraining} />
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        <li>Session on this browser <Button variant="secondary" size="sm">Sign out</Button></li>
      </ul>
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
  if (loading) return <SettingsFrame title="Security" active="Security" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Security" active="Security" user={user} onNavigate={onNavigate} className={className}>
      <div className="flex items-center justify-between rounded-lg border p-3">
        <span>Require SSO</span>
        <Switch label="Require SSO" checked={sso} onCheckedChange={setSso} />
      </div>
      <TextField label="Allowed IP" placeholder="203.0.113.10" />
    </SettingsFrame>
  );
}

export function SettingsTeamsScreen({
  members = [{ id: 'alex', name: 'Alex Morgan', role: 'Admin' }, { id: 'priya', name: 'Priya Shah', role: 'Member' }],
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps & { members?: { id: string; name: string; role: string }[] }) {
  if (loading) return <SettingsFrame title="Teams" active="Teams" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Teams" active="Teams" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-3 text-sm">{members.length} seats in use</p>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Members</caption>
        <thead><tr><th>Name</th><th>Role</th></tr></thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id}><td>{member.name}</td><td>{member.role}</td></tr>
          ))}
        </tbody>
      </table>
      <Button className="mt-3">Invite</Button>
    </SettingsFrame>
  );
}

export function SettingsBillingScreen({
  user,
  loading,
  onNavigate,
  className,
}: ScreenBaseProps) {
  if (loading) return <SettingsFrame title="Billing" active="Billing" user={user} onNavigate={onNavigate} className={className}><ScreenLoading /></SettingsFrame>;
  return (
    <SettingsFrame title="Billing" active="Billing" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-3 text-sm">Team plan, next bill $48.00</p>
      <BillingSchedule title="Billing schedule" />
    </SettingsFrame>
  );
}
