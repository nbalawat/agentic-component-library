import type { TreeAgent } from '../lib/tree';
import type { AccountRow, ActivityItem, ChatMessage, OrchestrationAgent, RunStep, ScreenFile } from './types';

export const FIXTURE_NOW = 1_700_000_094_000;

export const runRoot: TreeAgent = {
  id: 'lead',
  name: 'Orchestrator',
  model: 'Opus',
  task: 'Prepare the Q3 board update',
  status: 'running',
  cost: 0.42,
  started: FIXTURE_NOW - 80_000,
  children: [
    {
      id: 'research',
      name: 'Researcher',
      task: 'Compare competitor pricing',
      status: 'done',
      cost: 0.29,
      started: FIXTURE_NOW - 70_000,
      ended: FIXTURE_NOW - 25_000,
    },
    {
      id: 'writer',
      name: 'Writer',
      task: 'Draft the board memo',
      status: 'waiting',
      ask: 'Publish the draft?',
      cost: 0.18,
      started: FIXTURE_NOW - 60_000,
    },
  ],
};

export const runSteps: RunStep[] = [
  { id: 'collect', title: 'Collect sources', status: 'done', tool: 'search_web', toolCalls: [{ name: 'search_web', summary: '3 pages', status: 'success', args: { q: 'q3 pricing' }, result: { hits: 3 }, duration: 820 }] },
  { id: 'draft', title: 'Draft the memo', status: 'done', tool: 'write', toolCalls: [{ name: 'write_doc', summary: 'board-memo.md', status: 'success', args: { file: 'board-memo.md' }, result: { file: 'board-memo.md', words: 420, changed: 21 }, duration: 1100 }] },
  {
    id: 'approve',
    title: 'Wait for approval',
    status: 'active',
    approval: { title: 'Publish the draft', description: 'The memo is ready for the board.', risk: 'medium', details: [{ label: 'Audience', value: 'Board' }] },
  },
  { id: 'send', title: 'Send the update', status: 'pending' },
];

export const runDraft = {
  original: 'Revenue grew this quarter.',
  suggested: 'Revenue grew 12% this quarter, led by the enterprise plan.',
  label: 'Board memo',
};

export const runFiles: ScreenFile[] = [
  { name: 'board-memo.md', kind: 'doc', body: 'Q3 board update draft' },
  { name: 'pricing.csv', kind: 'table', body: 'plan,price' },
];

export const chatMessages: ChatMessage[] = [
  { id: 'm1', role: 'user', text: 'Compare the three pricing pages.' },
  { id: 'm2', role: 'assistant', text: 'I am checking the public pages and drafting a comparison.' },
];

export const orchestrationAgents: OrchestrationAgent[] = [
  { id: 'lead', name: 'Orchestrator', role: 'Lead', task: 'Write the Q4 market report on European e-bike makers', model: 'Opus 5.5', status: 'running', start: 0, cost: 2.18, tokens: '84.2K', duration: '1m 40s', tasks: [{ id: 't0', title: 'Split the work across research, analysis and writing', status: 'done' }], context: 'Market research · run_8f3a2c' },
  { id: 'research', parent: 'lead', name: 'Researcher', role: 'Research', task: 'Find what each maker sold, at what price, and why', model: 'Sonnet 5.5', status: 'done', start: 2_000, end: 43_000, cost: 0.41, tokens: '62.1K', duration: '41s', tasks: [{ id: 't1', title: 'Collect maker sales and prices', status: 'done' }], context: 'Twelve largest makers' },
  { id: 'web', parent: 'research', name: 'Web search', role: 'Research', task: 'Find 2025 sales figures for the twelve largest makers', model: 'Gemini 3.8 Flash', status: 'done', start: 3_000, end: 15_000, cost: 0.06, tokens: '18.4K', duration: '12s' },
  { id: 'pages', parent: 'research', name: 'Page reader', role: 'Research', task: 'Read the 18 best sources in full and pull the numbers', model: 'Gemini 3.8 Flash', status: 'done', start: 8_000, end: 15_100, cost: 0.04, tokens: '22.0K', duration: '7.1s' },
  { id: 'scan', parent: 'research', name: 'Competitor scan', role: 'Research', task: 'Compare price, range and channels across nine makers', model: 'GPT-6 Mini', status: 'done', start: 6_000, end: 42_000, cost: 0.08, tokens: '14.2K', duration: '36s' },
  { id: 'prices', parent: 'research', name: 'Pricing scraper', role: 'Research', task: "Collect list prices for 64 models from the makers' shops", model: 'Gemini 3.8 Flash', status: 'done', start: 10_000, end: 27_000, cost: 0.03, tokens: '9.8K', duration: '17s' },
  { id: 'analyst', parent: 'lead', name: 'Data analyst', role: 'Analysis', task: 'Size the market and model its growth up to 2028', model: 'GPT-6 Sol', status: 'done', start: 20_000, end: 79_000, cost: 0.62, tokens: '71.5K', duration: '59s' },
  { id: 'filings', parent: 'analyst', name: 'Filings reader', role: 'Analysis', task: 'Pull revenue and margins from seven annual reports', model: 'Sonnet 5.5', status: 'done', start: 22_000, end: 42_000, cost: 0.19, tokens: '28.3K', duration: '20s' },
  { id: 'sizing', parent: 'analyst', name: 'Market sizing', role: 'Analysis', task: 'Estimate the 2025 market size for each country', model: 'GPT-6 Mini', status: 'done', start: 30_000, end: 55_000, cost: 0.04, tokens: '11.6K', duration: '25s' },
  { id: 'charts', parent: 'analyst', name: 'Chart builder', role: 'Analysis', task: 'Draw the six charts for the report', model: 'Sonnet 5.5', status: 'done', start: 60_000, end: 71_000, cost: 0.08, tokens: '8.4K', duration: '11s' },
  { id: 'writer', parent: 'lead', name: 'Writer', role: 'Writing', task: 'Draft the report from the findings and the charts', model: 'Opus 5.5', status: 'waiting', start: 44_000, cost: 0.39, tokens: '41.0K', duration: '56s', ask: 'Approve the draft?', tasks: [{ id: 't2', title: 'Draft the six sections', status: 'waiting' }], context: 'Findings and six charts' },
  { id: 'outline', parent: 'writer', name: 'Outline', role: 'Writing', task: 'Outline six sections and the executive summary', model: 'Sonnet 5.5', status: 'done', start: 45_000, end: 52_700, cost: 0.05, tokens: '6.2K', duration: '7.7s' },
  { id: 'sections', parent: 'writer', name: 'Section drafter', role: 'Writing', task: 'Write sections 1–6 with a citation for every number', model: 'Sonnet 5.5', status: 'queued', start: 53_000, duration: '–' },
  { id: 'facts', parent: 'lead', name: 'Fact-checker', role: 'Review', task: 'Check every number and quote in the findings', model: 'Sonnet 5.5', status: 'running', start: 72_000, cost: 0.13, tokens: '19.7K', duration: '28s' },
  { id: 'claims', parent: 'facts', name: 'Claim check', role: 'Review', task: 'Check 58 claims against their sources', model: 'GPT-6 Mini', status: 'failed', start: 74_000, end: 82_500, cost: 0.03, tokens: '7.1K', duration: '8.5s', error: 'Two sources timed out' },
  { id: 'retry', parent: 'facts', name: 'Claim check · retry', role: 'Review · retry', task: 'Check the 17 claims that are left, with backoff', model: 'GPT-6 Mini', status: 'running', start: 83_000, cost: 0.01, tokens: '3.4K', duration: '17s', retryOf: 'claims' },
  { id: 'reviewer', parent: 'lead', name: 'Reviewer', role: 'Review', task: 'Read the draft end to end and sign it off', model: 'Opus 5.5', status: 'queued', duration: '–' },
];

export const accounts: AccountRow[] = [
  { id: 'bluepeak', name: 'Bluepeak', country: 'Canada', signal: 'funding', people: 214, growth: 18, hoursSinceFound: 2, fit: 92, domain: 'bluepeak.example', industry: 'Climate', founded: 2018, stage: 'Series B' },
  { id: 'lumen', name: 'Lumen Health', country: 'United Kingdom', signal: 'hiring', people: 486, growth: 31, hoursSinceFound: 5, fit: 86, domain: 'lumenhealth.example', industry: 'Health', founded: 2016, stage: 'Series C' },
  { id: 'orbit', name: 'Orbit Freight', country: 'Netherlands', signal: 'market', people: 1240, growth: 7, hoursSinceFound: 9, fit: 71, domain: 'orbitfreight.example', industry: 'Logistics', founded: 2011, stage: 'Growth' },
  { id: 'fernway', name: 'Fernway', country: 'Germany', signal: 'launch', people: 96, growth: 22, hoursSinceFound: 14, fit: 88, domain: 'fernway.example', industry: 'Software', founded: 2020, stage: 'Series A' },
  { id: 'quanta', name: 'Quanta Retail', country: 'United States', signal: 'growth', people: 3120, growth: 12, hoursSinceFound: 20, fit: 64, domain: 'quantaretail.example', industry: 'Retail', founded: 2004, stage: 'Public' },
  { id: 'halcyon', name: 'Halcyon AI', country: 'France', signal: 'funding', people: 58, growth: 64, hoursSinceFound: 24, fit: 95, domain: 'halcyon.example', industry: 'AI', founded: 2022, stage: 'Seed' },
  { id: 'kestrel', name: 'Kestrel Pay', country: 'Singapore', signal: 'leadership', people: 730, growth: 4, hoursSinceFound: 26, fit: 58, domain: 'kestrelpay.example', industry: 'Fintech', founded: 2015, stage: 'Series C' },
  { id: 'mosaic', name: 'Mosaic Learning', country: 'Australia', signal: 'hiring', people: 342, growth: 27, hoursSinceFound: 28, fit: 77, domain: 'mosaiclearning.example', industry: 'Education', founded: 2017, stage: 'Series B' },
  { id: 'tidepool', name: 'Tidepool', country: 'Portugal', signal: 'launch', people: 41, growth: 15, hoursSinceFound: 48, fit: 81, domain: 'tidepool.example', industry: 'Climate', founded: 2021, stage: 'Series A' },
  { id: 'ardent', name: 'Ardent Robotics', country: 'Japan', signal: 'market', people: 1890, growth: 9, hoursSinceFound: 50, fit: 69, domain: 'ardent.example', industry: 'Robotics', founded: 2009, stage: 'Growth' },
  { id: 'corvid', name: 'Corvid Security', country: 'Israel', signal: 'growth', people: 412, growth: 19, hoursSinceFound: 72, fit: 74, domain: 'corvid.example', industry: 'Security', founded: 2014, stage: 'Series B' },
  { id: 'sundial', name: 'Sundial Energy', country: 'Spain', signal: 'leadership', people: 1105, growth: -3, hoursSinceFound: 96, fit: 42, domain: 'sundial.example', industry: 'Energy', founded: 2008, stage: 'Public' },
];

export const activityItems: ActivityItem[] = [
  { id: 'a1', at: '12:58', app: 'Gmail', text: 'Sent the weekly update to Priya Shah', task: 'Weekly update', by: 'approved', preview: 'To priya.shah@northwind.com · Subject Northwind – week 46', cost: '€0.04' },
  { id: 'a2', at: '12:32', app: 'Billing', text: 'Refunded 38 € to Hannah Kim', task: 'Billing webhooks', by: 'auto', final: 'The refund already settled' },
  { id: 'a7', at: '12:06', app: 'Slack', text: 'Posted the staging link in #platform', task: 'Billing webhooks', by: 'auto' },
  { id: 'a5', at: '11:35', app: 'GitHub', text: 'Opened pull request #482 – Retry failed billing webhooks', task: 'Billing webhooks', by: 'auto' },
  { id: 'a8', at: '10:10', app: 'Calendar', text: 'Booked a review call with Tom Becker for Thursday 10:30', task: 'Onboarding emails', by: 'approved' },
  { id: 'a9', at: '09:10', app: 'Docs', text: 'Created “Northwind – ingest design” in Clients', task: 'Ingest pipeline', by: 'auto' },
  { id: 'a3', at: 'Yesterday', app: 'GitHub', text: 'Merged #479 – Move our apps to API v2', task: 'API migration', by: 'approved', final: 'The merge already landed' },
  { id: 'a6', at: 'Yesterday', app: 'Mail', text: 'Sent an invoice reminder to Lumen Studio', task: 'Billing webhooks', by: 'approved', undone: true },
  { id: 'a4', at: 'Yesterday', app: 'Mail', text: 'Asked Tom Becker for the staging keys', task: 'Billing webhooks', by: 'approved', final: 'The keys were already rotated' },
];

export const agents = [
  { id: 'builder', name: 'Builder', role: 'Writes and ships code', status: 'running', task: 'Checking 48,210 rows', model: 'Opus 5.5', runs: 38, cost: 46 },
  { id: 'reviewer', name: 'Reviewer', role: 'Reviews pull requests', status: 'running', task: 'Review PR #482', model: 'Sonnet 5.5', runs: 64, cost: 22 },
  { id: 'writer', name: 'Writer', role: 'Drafts posts, emails and notes', status: 'running', task: 'Draft the memo', model: 'Sonnet 5.5', runs: 27, cost: 12 },
  { id: 'ops', name: 'Ops', role: 'Keeps data and tools tidy', status: 'idle', task: 'Idle', model: 'GPT-6 mini', runs: 112, cost: 9 },
  { id: 'research', name: 'Researcher', role: 'Reads widely, writes cited briefs', status: 'idle', task: 'Compare competitors', model: 'Gemini 3.8 Pro', runs: 9, cost: 32 },
  { id: 'support', name: 'Support', role: 'Answers customer questions', status: 'paused', task: 'Paused', model: 'Grok 5', runs: 0, cost: 0 },
];

export const laneAgents = [
  { id: 'research', name: 'Researcher' },
  { id: 'writer', name: 'Writer' },
];

export const laneTasks = [
  { id: 't1', agentId: 'research', title: 'Compare pricing', status: 'done' as const, start: FIXTURE_NOW - 50_000, end: FIXTURE_NOW - 20_000 },
  { id: 't2', agentId: 'writer', title: 'Draft memo', status: 'waiting' as const, start: FIXTURE_NOW - 18_000, ask: 'Publish?' },
];

export const workspace = { name: 'Acme', slug: 'acme', context: 'B2B pricing research for the board.' };
export const user = { name: 'Alex Morgan' };
