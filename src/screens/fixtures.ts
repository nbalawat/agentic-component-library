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
  { id: 'collect', title: 'Collect sources', status: 'done', tool: 'search_web', toolCalls: [{ name: 'search_web', summary: '3 pages', status: 'success', args: { q: 'q3 pricing' }, result: { hits: 3 } }] },
  { id: 'draft', title: 'Draft the memo', status: 'done', tool: 'write', toolCalls: [{ name: 'write_doc', summary: 'board-memo.md', status: 'success' }] },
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
  { id: 'lead', name: 'Orchestrator', role: 'Lead', task: 'Market research', model: 'Opus', status: 'running', start: 0, cost: 0.42, tasks: [{ id: 't0', title: 'Split the work', status: 'done' }] },
  { id: 'research', parent: 'lead', name: 'Researcher', role: 'Research', task: 'Compare competitors', model: 'Sonnet', status: 'done', start: 4_000, end: 40_000, cost: 0.29 },
  { id: 'writer', parent: 'lead', name: 'Writer', role: 'Write', task: 'Draft the memo', model: 'Sonnet', status: 'waiting', start: 12_000, cost: 0.18, ask: 'Publish the draft?' },
];

export const accounts: AccountRow[] = [
  { id: 'acme', name: 'Acme Health', country: 'US', signal: 'hiring', people: 240, growth: 12, hoursSinceFound: 6, fit: 92, domain: 'acme.example', industry: 'Health' },
  { id: 'north', name: 'Northwind', country: 'UK', signal: 'funding', people: 80, growth: 4, hoursSinceFound: 18, fit: 77, domain: 'north.example', industry: 'Logistics' },
  { id: 'lumen', name: 'Lumen Labs', country: 'DE', signal: 'launch', people: 36, growth: 21, hoursSinceFound: 2, fit: 88, domain: 'lumen.example', industry: 'AI' },
];

export const activityItems: ActivityItem[] = [
  { id: 'a1', at: '09:14', app: 'Mail', text: 'Sent the weekly update to Priya Shah', task: 'Weekly update', by: 'approved' },
  { id: 'a2', at: '09:02', app: 'Docs', text: 'Drafted the Q3 memo', task: 'Board prep', by: 'auto' },
  { id: 'a3', at: 'Yesterday', app: 'Calendar', text: 'Moved the review to Friday', by: 'auto', final: 'The meeting already happened' },
];

export const agents = [
  { id: 'lead', name: 'Orchestrator', role: 'Lead', status: 'running', task: 'Prepare the Q3 board update' },
  { id: 'research', name: 'Researcher', role: 'Research', status: 'done', task: 'Compare competitors' },
  { id: 'writer', name: 'Writer', role: 'Write', status: 'waiting', task: 'Draft the memo' },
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
