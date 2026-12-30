import { FormEvent, useState } from 'react';
import { SetupGuide } from '../components/library/setup-guide';
import { Button } from '../ui/button';
import { Switch } from '../ui/switch';
import { TextField } from '../components/library/text-field';
import { ScreenFrame } from './frame';
import type { ScreenBaseProps } from './types';

const STEPS = ['Workspace', 'Tools', 'Team', 'First agent'] as const;

export function OnboardingScreen({
  defaultStep = 2,
  defaultInvites = ['jamie@acme.com'],
  workspace = 'Acme',
  user,
  onComplete,
  onNavigate,
  className,
}: ScreenBaseProps & {
  defaultStep?: 1 | 2 | 3 | 4;
  defaultInvites?: string[];
  onComplete?: (values: { workspace: string; tools: string[]; invites: string[]; template: string }) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(defaultStep);
  const [name, setName] = useState(workspace);
  const [tools, setTools] = useState<string[]>(['Mail']);
  const [invites, setInvites] = useState(defaultInvites.join(', '));
  const [template, setTemplate] = useState('Research');
  const first = (user?.name ?? 'Alex Morgan').split(' ')[0];
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (step < 4) {
      setStep((current) => (current + 1) as 1 | 2 | 3 | 4);
      return;
    }
    onComplete?.({ workspace: name, tools, invites: invites.split(',').map((item) => item.trim()).filter(Boolean), template });
  };
  return (
    <ScreenFrame title="Onboarding" workspace={name} user={user} onNavigate={onNavigate} className={className} active="Home">
      <div className="grid gap-6 md:grid-cols-[200px_1fr]">
        <div>
          <p className="mb-3 text-lg font-semibold">Welcome, {first}</p>
          <ol className="space-y-1">
            {STEPS.map((label, index) => {
              const value = (index + 1) as 1 | 2 | 3 | 4;
              return (
                <li key={label}>
                  <button type="button" aria-current={step === value ? 'step' : undefined} className="w-full rounded-md px-2 py-1 text-left text-sm" onClick={() => setStep(value)}>
                    {label}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <form className="space-y-3" onSubmit={submit}>
          {step === 1 ? <TextField label="Workspace" value={name} onChange={(event) => setName(event.target.value)} /> : null}
          {step === 2 ? (
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Connect tools</legend>
              {['Mail', 'Docs', 'Calendar'].map((tool) => (
                <div key={tool} className="flex items-center justify-between rounded-lg border p-2">
                  <span>{tool}</span>
                  <Switch
                    label={`Connect ${tool}`}
                    checked={tools.includes(tool)}
                    onCheckedChange={(checked) => setTools((current) => (checked ? [...current, tool] : current.filter((item) => item !== tool)))}
                  />
                </div>
              ))}
            </fieldset>
          ) : null}
          {step === 3 ? <TextField label="Invites" value={invites} onChange={(event) => setInvites(event.target.value)} /> : null}
          {step === 4 ? (
            <fieldset>
              <legend className="text-sm font-medium">First agent</legend>
              {['Research', 'Support', 'Ops'].map((item) => (
                <label key={item} className="mt-2 flex items-center gap-2 text-sm">
                  <input type="radio" name="template" checked={template === item} onChange={() => setTemplate(item)} />
                  {item}
                </label>
              ))}
            </fieldset>
          ) : null}
          <Button type="submit">{step === 4 ? 'Create agent' : 'Continue'}</Button>
        </form>
      </div>
      <div className="mt-6">
        <SetupGuide title="Getting started" groups={[{ id: 'g1', title: 'Finish setup' }]} />
      </div>
    </ScreenFrame>
  );
}

export function OnboardingWebsiteScreen({
  sources = ['acme.example', 'docs.acme.example'],
  user,
  onNavigate,
  className,
}: ScreenBaseProps & { sources?: string[] }) {
  return (
    <ScreenFrame title="Website" user={user} onNavigate={onNavigate} className={className}>
      <p className="mb-3 text-sm">Add the website, docs and help center the assistant should learn from.</p>
      <ul className="flex flex-wrap gap-2">
        {sources.map((source) => <li key={source} className="rounded-full border px-3 py-1 text-sm">{source}</li>)}
      </ul>
    </ScreenFrame>
  );
}

export function OnboardingBrandScreen({
  company = 'Acme',
  aliases = ['Acme Health'],
  user,
  onNavigate,
  className,
}: ScreenBaseProps & { company?: string; aliases?: string[] }) {
  const [name, setName] = useState(company);
  return (
    <ScreenFrame title="Brand" user={user} onNavigate={onNavigate} className={className}>
      <TextField label="Company name" value={name} onChange={(event) => setName(event.target.value)} />
      <p className="mt-3 text-sm">Also known as {aliases.join(', ')}</p>
      <p className="mt-4 rounded-xl border p-3 text-sm">Assistant card: {name}</p>
    </ScreenFrame>
  );
}

export function OnboardingToneScreen({
  user,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [tone, setTone] = useState('Warm');
  return (
    <ScreenFrame title="Tone" user={user} onNavigate={onNavigate} className={className}>
      <label className="grid gap-1 text-sm">
        Tone
        <select className="h-9 rounded-md border px-2" value={tone} onChange={(event) => setTone(event.target.value)}>
          <option>Warm</option>
          <option>Direct</option>
          <option>Formal</option>
        </select>
      </label>
      <p className="mt-4 rounded-xl border p-3 text-sm">Test reply in a {tone.toLowerCase()} tone: Happy to help with that.</p>
    </ScreenFrame>
  );
}

export function OnboardingReadyScreen({
  summary = { name: 'Acme assistant', voice: 'Warm', handover: 'Priya Shah' },
  user,
  onNavigate,
  className,
}: ScreenBaseProps & { summary?: { name: string; voice: string; handover: string } }) {
  return (
    <ScreenFrame title="Ready" user={user} onNavigate={onNavigate} className={className}>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt>Name</dt><dd>{summary.name} <Button variant="ghost" size="sm">Edit</Button></dd></div>
        <div className="flex justify-between"><dt>Voice</dt><dd>{summary.voice} <Button variant="ghost" size="sm">Edit</Button></dd></div>
        <div className="flex justify-between"><dt>Handover</dt><dd>{summary.handover} <Button variant="ghost" size="sm">Edit</Button></dd></div>
      </dl>
      <Button className="mt-4" onClick={() => onNavigate?.('Home')}>Open dashboard</Button>
    </ScreenFrame>
  );
}
