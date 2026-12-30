import type { ReactNode } from 'react';
import type { TreeAgent } from '../lib/tree';
import type { PlanStep } from '../components/agents/agent-plan';
import type { LaneAgent, LaneTask } from '../components/agents/agent-lanes';

export type ScreenUser = { name: string; avatar?: string; email?: string };

export type ScreenBaseProps = {
  workspace?: string;
  user?: ScreenUser;
  loading?: boolean;
  empty?: boolean;
  onNavigate?: (label: string) => void;
  className?: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};

export type RunToolCall = {
  name: string;
  summary?: string;
  args?: unknown;
  result?: unknown;
  duration?: number;
  status?: 'running' | 'success' | 'error';
};

export type RunApproval = {
  title: string;
  description?: string;
  risk?: 'low' | 'medium' | 'high';
  details?: { label: string; value: string }[];
};

export type RunStep = PlanStep & {
  toolCalls?: RunToolCall[];
  approval?: RunApproval;
};

export type ScreenFile = {
  name: string;
  kind?: 'doc' | 'table' | 'code' | 'image' | 'folder';
  body?: string;
};

export type OrchestrationAgent = {
  id: string;
  parent?: string;
  name: string;
  role?: string;
  task: string;
  model?: string;
  status: TreeAgent['status'];
  start?: number;
  end?: number;
  cost?: number;
  tokens?: string;
  duration?: string;
  ask?: string;
  error?: string;
  retryOf?: string;
  tasks?: { id: string; title: string; status?: string }[];
  context?: string;
};

export type AccountRow = {
  id: string;
  name: string;
  country?: string;
  signal?: string;
  people?: number;
  growth?: number;
  hoursSinceFound?: number;
  fit?: number;
  domain?: string;
  industry?: string;
  founded?: number;
  stage?: string;
  logo?: string;
};

export type ActivityItem = {
  id: string;
  at: string;
  app: string;
  text: string;
  task?: string;
  by: 'auto' | 'approved';
  undone?: boolean;
  final?: string;
  preview?: string;
  cost?: string;
  rule?: string;
};

export type NamedItem = { id: string; title?: string; name?: string; status?: string; detail?: string; description?: string };

export type ScreenSlots = {
  children?: ReactNode;
};

export type { TreeAgent, PlanStep, LaneAgent, LaneTask };
