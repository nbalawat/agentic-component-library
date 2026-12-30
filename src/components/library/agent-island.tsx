import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentIslandProps = {
  steps?: unknown[];
  kind?: string;
  label?: unknown;
  agent?: unknown;
  status?: string;
  progress?: number;
  elapsed?: number;
  summary?: string;
  open?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  onPauseChange?: ((...args: any[]) => void);
  onStop?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentIsland(props: AgentIslandProps) {
  return (
    <FamilyView
      name="Agent Island"
      slug="agent-island"
      family="list"
      summary="What an agent is doing right now as a small pill that changes shape with every step and opens into a panel with the last steps, Pause and Stop"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentIsland;
