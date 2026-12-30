import { useMemo, useState } from 'react';
import catalog from '../library/catalog.json';
import * as Library from '../components/library';
import { AgentTree } from '../components/agents/agent-tree';
import { AgentLanes } from '../components/agents/agent-lanes';
import { AgentPlan } from '../components/agents/agent-plan';
import { AgentSteering } from '../components/agents/agent-steering';
import { DelegateBoard } from '../components/agents/delegate-board';
import type { TreeAgent } from '../lib/tree';

const sampleRoot: TreeAgent = {
  id: 'lead',
  name: 'Orchestrator',
  model: 'Opus',
  task: 'Launch the pricing page',
  status: 'running',
  cost: 0.42,
  started: Date.now() - 80_000,
  children: [
    { id: 'research', name: 'Researcher', task: 'Compare competitors', status: 'done', cost: 0.29, started: Date.now() - 70_000, ended: Date.now() - 25_000, children: [
      { id: 'sources', name: 'Scout', task: 'Collect sources', status: 'done', cost: 0.08, started: Date.now() - 68_000, ended: Date.now() - 40_000 },
    ] },
    { id: 'build', name: 'Coder', task: 'Build the page', status: 'waiting', ask: 'Publish the draft?', cost: 0.18, started: Date.now() - 60_000 },
  ],
};

const registry = Library as unknown as Record<string, (props: Record<string, unknown>) => JSX.Element | null>;

function exportName(name: string) {
  return name.split(/[^A-Za-z0-9]+/).filter(Boolean).map((part) => part[0].toUpperCase() + part.slice(1)).join('');
}

const HAND = new Set(['agent-tree', 'agent-lanes', 'agent-plan', 'agent-steering', 'delegate-board']);

export function LibraryGallery() {
  const [query, setQuery] = useState('');
  const [slug, setSlug] = useState('agent-tree');
  const [dark, setDark] = useState(false);
  const items = useMemo(() => catalog.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())), [query]);
  const current = catalog.find((item) => item.slug === slug) ?? catalog[0];
  const Comp = registry[exportName(current.name)];

  return (
    <div className={dark ? 'dark min-h-screen bg-slate-950 text-slate-100' : 'min-h-screen bg-slate-50 text-slate-900'} data-theme={dark ? 'dark' : 'default'}>
      <div className="mx-auto grid max-w-7xl gap-4 p-4 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-xl border bg-white p-3 dark:bg-slate-900">
          <input aria-label="Search components" className="mb-2 h-9 w-full rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
          <button type="button" className="mb-2 text-sm text-accent" onClick={() => setDark((value) => !value)}>{dark ? 'Light theme' : 'Dark theme'}</button>
          <div className="max-h-[70vh] space-y-1 overflow-auto">
            {items.map((item) => (
              <button key={item.slug} type="button" className={`block w-full rounded px-2 py-1 text-left text-sm ${item.slug === slug ? 'bg-blue-50 text-blue-700' : ''}`} onClick={() => setSlug(item.slug)}>
                {item.name}
              </button>
            ))}
          </div>
        </aside>
        <main className="space-y-4">
          <h1 className="text-xl font-semibold">{current.name}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{current.summary}</p>
          {slug === 'agent-tree' ? <AgentTree root={sampleRoot} onSelect={() => undefined} onResolve={() => undefined} /> : null}
          {slug === 'agent-lanes' ? <AgentLanes agents={[{ id: 'research', name: 'Researcher' }]} tasks={[{ id: 't1', agentId: 'research', title: 'Compare pricing', status: 'running', start: Date.now() - 20_000 }]} /> : null}
          {slug === 'agent-plan' ? <AgentPlan title="Plan" defaultSteps={[{ id: '1', title: 'Draft the memo' }]} onRun={() => undefined} /> : null}
          {slug === 'agent-steering' ? <AgentSteering title="Run" steps={[{ id: '1', title: 'Draft', status: 'active' }]} queue={[]} onQueue={() => undefined} /> : null}
          {slug === 'delegate-board' ? <DelegateBoard agents={[{ id: 'a', name: 'Writer' }]} tasks={[{ id: 't', title: 'Write notes', estimate: 12 }]} onAssign={() => undefined} /> : null}
          {!HAND.has(slug) && Comp != null && slug === 'data-table' ? (
            <Comp
              title="Design Stack"
              columns={[
                { key: 'tool', label: 'Tool', type: 'title' },
                { key: 'category', label: 'Category', type: 'tag' },
                { key: 'website', label: 'Website', type: 'link' },
                { key: 'renews', label: 'Renews' },
              ]}
              rows={[
                { id: 'figma', tool: 'Figma', category: 'Design', website: 'figma.com', renews: 'Mar 12, 2026' },
                { id: 'linear', tool: 'Linear', category: 'Issue tracking', website: 'linear.app', renews: 'Jan 4, 2026' },
                { id: 'vercel', tool: 'Vercel', category: 'Hosting', website: 'vercel.com', renews: 'Aug 21, 2026' },
              ]}
            />
          ) : null}
          {!HAND.has(slug) && Comp != null && slug === 'filter-menu' ? (
            <Comp
              title="Filters"
              groups={[
                { id: 'stage', label: 'Stage', options: [{ id: 'lead', label: 'New lead' }, { id: 'qualified', label: 'Qualified' }, { id: 'proposal', label: 'Proposal sent' }, { id: 'negotiation', label: 'Negotiation' }] },
                { id: 'deal', label: 'Deal', chipPrefix: 'Deal', options: [{ id: '5-20', label: '$5k–20k' }] },
                { id: 'region', label: 'Region', options: [{ id: 'dach', label: 'DACH' }] },
              ]}
              defaultOpen={['stage']}
            />
          ) : null}
          {!HAND.has(slug) && Comp != null && slug === 'pagination' ? (
            <Comp page={1} total={1284} pageSize={25} pageSizes={[25, 50, 100]} onPageChange={() => undefined} />
          ) : null}
          {!HAND.has(slug) && Comp != null && slug === 'decision-inbox' ? (
            <Comp
              decisions={[
                { id: 'onboarding', title: 'Roll out the new onboarding to everyone?', detail: 'Test won with +8% activation · 2 weeks of data', primary: 'Roll out', secondary: 'Keep testing' },
                { id: 'figma', title: 'Renew Figma for the design team?', detail: '12 seats · $1,800 per year · renews in 5 days', primary: 'Renew', secondary: 'Change seats', collapsed: true },
              ]}
            />
          ) : null}
          {!HAND.has(slug) && Comp != null && slug === 'calendar' ? (
            <Comp
              events={[
                { id: 'standup', title: 'Standup', start: '2026-02-04T09:00', end: '2026-02-04T09:15', people: [{ name: 'Alex Morgan' }, { name: 'Priya Shah' }] },
                { id: 'sprint', title: 'Sprint planning', start: '2026-02-04T10:00', end: '2026-02-04T11:30', people: [{ name: 'Alex Morgan' }, { name: 'Jonas Weber' }], link: { label: 'Join on Google Meet', href: '#meet' } },
                { id: 'lunch', title: 'Lunch with Mara', start: '2026-02-05T13:00', end: '2026-02-05T14:00', tone: 'orange', people: [{ name: 'Mara Klein' }] },
                { id: 'interview', title: 'Interview – Senior engineer', start: '2026-02-06T15:00', end: '2026-02-06T16:00', tone: 'violet', people: [{ name: 'Priya Shah' }], link: { label: 'Join on Zoom', href: '#zoom' } },
              ]}
              today="2026-02-04"
              date="2026-02-04"
            />
          ) : null}
          {!HAND.has(slug) && Comp != null && slug === 'stat-card' ? (
            <Comp label="Spend" value={2600} format={(value: number) => `$${(value / 1000).toFixed(1)}k`} change={16.5} changeLabel="vs last week" />
          ) : null}
          {!HAND.has(slug) && Comp != null && slug === 'chat-composer' ? <Comp /> : null}
          {!HAND.has(slug) && Comp != null && slug === 'approval-card' ? (
            <Comp title="Send campaign email" description="October product update · Newsletter" risk="medium" details={[{ label: 'Subject', value: "What's new in October" }, { label: 'Send', value: 'Today, 9:00 AM' }]} />
          ) : null}
          {!HAND.has(slug) && Comp != null && slug === 'integration-picker' ? (
            <Comp
              appName="affectUI"
              defaultSelected="linear"
              integrations={[
                { id: 'linear', name: 'Linear', domain: 'linear.app', category: 'Project management', description: 'Turn requests from chat into issues and keep their status in sync both ways.', features: ['Create issues from any message', 'Two-way status sync', 'Link issues to customers'], connected: true },
                { id: 'notion', name: 'Notion', domain: 'notion.so', category: 'Docs & wiki', connected: true },
                { id: 'stripe', name: 'Stripe', domain: 'stripe.com', category: 'Payments', connected: true },
                { id: 'figma', name: 'Figma', domain: 'figma.com', category: 'Design', connected: false },
                { id: 'hubspot', name: 'HubSpot', domain: 'hubspot.com', category: 'CRM', connected: false },
                { id: 'shopify', name: 'Shopify', domain: 'shopify.com', category: 'Commerce', connected: false },
                { id: 'airtable', name: 'Airtable', domain: 'airtable.com', category: 'Databases', connected: false },
                { id: 'webflow', name: 'Webflow', domain: 'webflow.com', category: 'Website', connected: false },
                { id: 'vercel', name: 'Vercel', domain: 'vercel.com', category: 'Developer tools', connected: false },
                { id: 'clickup', name: 'ClickUp', domain: 'clickup.com', category: 'Project management', connected: false },
              ]}
            />
          ) : null}
          {!HAND.has(slug) && Comp != null && slug === 'trend-chart' ? (
            <Comp
              label="AI spend"
              labels={['Mar 3', 'Mar 4', 'Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9']}
              tooltipLabels={['Tue, Mar 3', 'Wed, Mar 4', 'Thu, Mar 5', 'Fri, Mar 6', 'Sat, Mar 7', 'Sun, Mar 8', 'Mon, Mar 9']}
              series={[
                { label: 'This period', values: [435, 390, 410, 460, 440, 480, 500] },
                { label: 'Last period', values: [378, 360, 370, 390, 400, 410, 420], previous: true },
              ]}
              variant="line"
            />
          ) : null}
          {!HAND.has(slug) && Comp != null && !['data-table', 'filter-menu', 'pagination', 'decision-inbox', 'calendar', 'stat-card', 'chat-composer', 'approval-card', 'integration-picker', 'trend-chart'].includes(slug) ? (
            <Comp
              title={current.name}
              name={current.name}
              label={current.name}
              code={'const run = true;'}
              columns={[{ key: 'name', label: 'Name' }]}
              rows={[{ id: 'r1', name: 'Researcher' }]}
              steps={[{ id: 's1', title: 'Collect sources', status: 'done' }]}
              agents={[{ id: 'a1', name: 'Researcher', status: 'running', task: 'Compare pricing' }]}
              tasks={[{ id: 't1', title: 'Compare pricing', status: 'running' }]}
              items={[{ id: 'i1', title: 'First item', status: 'done' }]}
              root={{ id: 'root', name: 'Root', status: 'running', children: [{ id: 'c1', name: 'Child', status: 'done' }] }}
              data={[{ value: 3 }, { value: 6 }, { value: 4 }]}
              checked={false}
              onCheckedChange={() => undefined}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
