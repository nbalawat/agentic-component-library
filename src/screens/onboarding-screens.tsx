import { FormEvent, KeyboardEvent, useState, type ReactNode } from 'react';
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
  const [invites, setInvites] = useState(defaultInvites);
  const [inviteDraft, setInviteDraft] = useState('');
  const [template, setTemplate] = useState('Research');
  const [done, setDone] = useState(false);
  const first = (user?.name ?? 'Alex Morgan').split(' ')[0];
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (step < 4) {
      setStep((current) => (current + 1) as 1 | 2 | 3 | 4);
      return;
    }
    setDone(true);
    onComplete?.({ workspace: name, tools, invites, template });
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
                  <button type="button" aria-label={label} aria-current={step === value ? 'step' : undefined} className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${step === value ? 'bg-blue-50 text-blue-700' : ''}`} onClick={() => setStep(value)}>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border text-xs" aria-hidden>{value}</span>
                    {label}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <form className="space-y-3" onSubmit={submit}>
          {step === 1 ? (
            <>
              <TextField label="Workspace" value={name} onChange={(event) => setName(event.target.value)} />
              <p className="text-xs text-slate-500">This name shows in the sidebar and in invites.</p>
            </>
          ) : null}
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
          {step === 3 ? (
            <div>
              <p className="mb-2 text-sm font-medium">Invites</p>
              <ul className="mb-2 flex flex-wrap gap-2">
                {invites.map((item) => (
                  <li key={item} className="flex items-center gap-1 rounded-full border px-2 py-1 text-sm">
                    {item}
                    <button type="button" aria-label={`Remove ${item}`} onClick={() => setInvites((rows) => rows.filter((value) => value !== item))}>×</button>
                  </li>
                ))}
              </ul>
              <input
                aria-label="Invites"
                className="h-9 w-full rounded-md border px-2 text-sm"
                value={inviteDraft}
                onChange={(event) => setInviteDraft(event.target.value)}
                onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
                  if (event.key === 'Enter' && inviteDraft.trim()) {
                    event.preventDefault();
                    setInvites((rows) => [...rows, inviteDraft.trim()]);
                    setInviteDraft('');
                  }
                  if (event.key === 'Backspace' && !inviteDraft && invites.length) setInvites((rows) => rows.slice(0, -1));
                }}
              />
            </div>
          ) : null}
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
          <div className="flex gap-2">
            <Button type="submit">{step === 4 ? 'Create agent' : 'Continue'}</Button>
            {step < 4 ? <Button type="button" variant="ghost" onClick={() => setStep((current) => (current + 1) as 1 | 2 | 3 | 4)}>Skip</Button> : null}
          </div>
          {done ? <p role="status">{template} is ready in {name}.</p> : null}
        </form>
      </div>
      <div className="mt-6">
        <SetupGuide title="Getting started" groups={[{ id: 'g1', title: 'Finish setup' }, { id: 'g2', title: 'Invite the team' }, { id: 'g3', title: 'Run the first agent' }]} />
      </div>
    </ScreenFrame>
  );
}

function SetupChrome({
  step,
  title,
  children,
  preview,
}: {
  step: number;
  title: string;
  children: ReactNode;
  preview: ReactNode;
}) {
  return (
    <div className="grid min-h-[560px] gap-6 rounded-xl border bg-slate-50 p-4 md:grid-cols-2">
      <div>
        <p className="text-xs text-slate-500">Step {step} of 4</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {[1, 2, 3, 4].map((item) => <span key={item} className={`h-1 flex-1 rounded-full ${item <= step ? 'bg-slate-900' : 'bg-slate-200'}`} />)}
        </div>
        <h2 className="mt-4 text-xl font-semibold">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
      <aside aria-hidden className="hidden overflow-hidden rounded-2xl border bg-white p-4 md:block">
        {preview}
      </aside>
    </div>
  );
}

export function OnboardingWebsiteScreen({
  sources = ['northwind.example', 'docs.northwind.example'],
  user,
  onNavigate,
  className,
}: ScreenBaseProps & { sources?: string[] }) {
  const [domains, setDomains] = useState(sources);
  const [draft, setDraft] = useState('');
  const [hint, setHint] = useState('');
  const [continued, setContinued] = useState(false);
  const add = () => {
    const value = draft.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].trim();
    if (!value) return;
    if (!value.includes('.')) {
      setHint('Use a domain such as acme.example');
      return;
    }
    setDomains((rows) => (rows.includes(value) ? rows : [...rows, value]));
    setDraft('');
    setHint('');
  };
  return (
    <ScreenFrame title="Website" user={user} onNavigate={onNavigate} className={className}>
      <SetupChrome
        step={1}
        title="Where should the Northwind assistant learn from?"
        preview={
          <div>
            <p className="text-sm font-semibold">Knowledge</p>
            <ul className="mt-2 space-y-1 text-sm">{domains.map((item) => <li key={item}>{item} · landing</li>)}</ul>
          </div>
        }
      >
        <p className="mb-3 text-sm">Add the website, docs and help center the assistant should learn from.</p>
        <ul className="mb-3 flex flex-wrap gap-2">
          {domains.map((source) => (
            <li key={source} className="flex items-center gap-1 rounded-full border px-3 py-1 text-sm">
              {source}
              <button type="button" aria-label={`Remove ${source}`} onClick={() => setDomains((rows) => rows.filter((item) => item !== source))}>×</button>
            </li>
          ))}
        </ul>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) {
              setContinued(true);
              onNavigate?.('Brand');
            } else add();
          }}
        >
          <input
            aria-label="Domain"
            aria-invalid={Boolean(hint)}
            className="h-10 w-full rounded-md border px-3 text-sm"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !draft && domains.length) setDomains((rows) => rows.slice(0, -1));
              if (event.key === ',' || event.key === ' ') {
                event.preventDefault();
                add();
              }
            }}
          />
          {hint ? <p className="mt-1 text-xs text-red-700" aria-live="polite">{hint}</p> : null}
          <Button className="mt-3" type="submit">Continue</Button>
          {continued ? <p className="mt-2 text-sm" role="status">Saved {domains.length} domains. Next: Brand.</p> : null}
        </form>
      </SetupChrome>
    </ScreenFrame>
  );
}

export function OnboardingBrandScreen({
  company = 'Northwind',
  aliases = ['Acme Health'],
  user,
  onNavigate,
  className,
}: ScreenBaseProps & { company?: string; aliases?: string[] }) {
  const [name, setName] = useState(company);
  const [names, setNames] = useState(aliases);
  const [draft, setDraft] = useState('');
  return (
    <ScreenFrame title="Brand" user={user} onNavigate={onNavigate} className={className}>
      <SetupChrome
        step={2}
        title="What should customers call you?"
        preview={<p className="rounded-xl border p-3 text-sm">Assistant card: {name}</p>}
      >
        <TextField label="Company name" value={name} onChange={(event) => setName(event.target.value)} />
        <p className="mt-3 text-sm">Also known as {names.join(', ') || 'no short forms yet'}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {names.map((item) => (
            <li key={item} className="flex items-center gap-1 rounded-full border px-2 py-1 text-sm">
              {item}
              <button type="button" aria-label={`Remove ${item}`} onClick={() => setNames((rows) => rows.filter((value) => value !== item))}>×</button>
            </li>
          ))}
        </ul>
        <input
          aria-label="Short form"
          className="mt-2 h-9 w-full rounded-md border px-2 text-sm"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if ((event.key === 'Enter' || event.key === ',') && draft.trim()) {
              event.preventDefault();
              setNames((rows) => [...rows, draft.trim()]);
              setDraft('');
            }
          }}
        />
        <p className="mt-2 text-xs text-slate-500" aria-live="polite">{names.length + 1} names</p>
        <p className="mt-4 rounded-xl border p-3 text-sm">Assistant card: {name}</p>
        <Button className="mt-3" onClick={() => onNavigate?.('Tone')}>Continue</Button>
        <p className="sr-only">Continue opens the Tone step</p>
      </SetupChrome>
    </ScreenFrame>
  );
}

export function OnboardingToneScreen({
  user,
  onNavigate,
  className,
}: ScreenBaseProps) {
  const [name, setName] = useState('Northwind assistant');
  const [tone, setTone] = useState('Warm');
  const [length, setLength] = useState('Balanced');
  const [handover, setHandover] = useState(true);
  const [email, setEmail] = useState('support@acme.example');
  const reply = tone === 'Direct' ? 'Here is the short answer.' : tone === 'Formal' ? 'Thank you for writing. Happy to help with that.' : 'Happy to help with that.';
  return (
    <ScreenFrame title="Tone" user={user} onNavigate={onNavigate} className={className}>
      <SetupChrome
        step={3}
        title="How should it sound?"
        preview={<p className="rounded-xl border p-3 text-sm">{name}: {reply}</p>}
      >
        <TextField label="Assistant name" value={name} onChange={(event) => setName(event.target.value)} />
        <label className="mt-3 grid gap-1 text-sm">
          Tone
          <select className="h-9 rounded-md border px-2" value={tone} onChange={(event) => setTone(event.target.value)}>
            <option>Warm</option>
            <option>Direct</option>
            <option>Formal</option>
          </select>
        </label>
        <fieldset className="mt-3">
          <legend className="text-sm font-medium">Reply length</legend>
          <div className="mt-2 flex gap-2">
            {['Short', 'Balanced', 'Detailed'].map((item) => (
              <label key={item} className="flex items-center gap-1 text-sm">
                <input type="radio" name="length" checked={length === item} onChange={() => setLength(item)} />
                {item}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-3 flex items-center justify-between rounded-lg border p-3">
          <span>Hand over when unsure</span>
          <Switch label="Hand over when unsure" checked={handover} onCheckedChange={setHandover} />
        </div>
        <TextField label="Handover email" value={email} disabled={!handover} onChange={(event) => setEmail(event.target.value)} />
        <p className="mt-4 rounded-xl border p-3 text-sm">Test reply in a {tone.toLowerCase()} tone: {reply}</p>
        <Button className="mt-3" onClick={() => onNavigate?.('Ready')}>Continue</Button>
      </SetupChrome>
    </ScreenFrame>
  );
}

export function OnboardingReadyScreen({
  summary = { name: 'Northwind assistant', voice: 'Warm', handover: 'Priya Shah' },
  user,
  onNavigate,
  className,
}: ScreenBaseProps & { summary?: { name: string; voice: string; handover: string } }) {
  return (
    <ScreenFrame title="Ready" user={user} onNavigate={onNavigate} className={className}>
      <SetupChrome
        step={4}
        title="The assistant is ready"
        preview={
          <div className="text-sm">
            <p className="font-semibold">{summary.name}</p>
            <p className="mt-2">Knowledge · northwind.example, docs.northwind.example</p>
            <p>Voice · {summary.voice}</p>
          </div>
        }
      >
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt>Learned from</dt><dd>northwind.example <Button variant="ghost" size="sm" onClick={() => onNavigate?.('Website')}>Edit learned from</Button></dd></div>
          <div className="flex justify-between"><dt>Name</dt><dd>{summary.name} <Button variant="ghost" size="sm" onClick={() => onNavigate?.('Tone')}>Edit name</Button></dd></div>
          <div className="flex justify-between"><dt>Voice</dt><dd>{summary.voice} <Button variant="ghost" size="sm" onClick={() => onNavigate?.('Tone')}>Edit voice</Button></dd></div>
          <div className="flex justify-between"><dt>Handover</dt><dd>{summary.handover} <Button variant="ghost" size="sm" onClick={() => onNavigate?.('Tone')}>Edit handover</Button></dd></div>
        </dl>
        <Button className="mt-4" onClick={() => onNavigate?.('Home')}>Open dashboard</Button>
      </SetupChrome>
    </ScreenFrame>
  );
}
