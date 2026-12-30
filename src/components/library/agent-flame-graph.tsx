import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentFlameGraphProps = {
  root?: unknown;
  kind?: string;
  start?: number;
  tokens?: number;
  icon?: React.ReactNode;
  now?: number;
  metric?: string;
  zoomId?: unknown;
  query?: string;
  onRetry?: ((...args: any[]) => void);
  title?: string;
  formatCost?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentFlameGraph(props: AgentFlameGraphProps) {
  return (
    <FamilyView
      name="Agent Flame Graph"
      slug="agent-flame-graph"
      family="tree"
      summary="A multi-agent run's call stack as a flame graph \u2013 the orchestrator on top, then subagents and their LLM and tool calls, every block as wide as it took"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentFlameGraph;
