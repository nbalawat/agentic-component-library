import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentRoadmapProps = {
  title?: string;
  lanes?: unknown[];
  agent?: unknown;
  start?: string;
  progress?: number;
  history?: unknown[];
  health?: string;
  after?: unknown;
  from?: string;
  today?: string;
  grid?: number;
  onAction?: ((...args: any[]) => void);
  onOpen?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentRoadmap(props: AgentRoadmapProps) {
  return (
    <FamilyView
      name="Agent Roadmap"
      slug="agent-roadmap"
      family="panel"
      summary="What your agents work on over the coming weeks and months, as lanes on a calendar \u2013 progress in each bar and how much later work will land than planned"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentRoadmap;
