import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type MultiAgentRunProps = {
  title?: string;
  runs?: unknown[];
  runsagents?: unknown[];
  state?: string;
  startedAt?: unknown;
  stats?: unknown[];
  height?: number;
  onStop?: ((...args: any[]) => void);
  onRestart?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function MultiAgentRun(props: MultiAgentRunProps) {
  return (
    <FamilyView
      name="Multi-Agent Run"
      slug="multi-agent-run"
      family="list"
      summary="Several lead agents working on one goal at once, each with its own subagents on a line below it, in a list of fixed height that follows the newest work"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default MultiAgentRun;
