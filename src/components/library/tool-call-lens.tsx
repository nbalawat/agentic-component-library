import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ToolCallLensProps = {
  calls?: unknown[];
  outcome?: string;
  slowAfter?: number;
  title?: string;
  agent?: string;
  start?: number;
  previousP95?: number;
  notes?: unknown[];
  explain?: ((...args: any[]) => void);
  intro?: unknown;
  ranges?: unknown[];
  range?: ((...args: any[]) => void);
  timeZone?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ToolCallLens(props: ToolCallLensProps) {
  return (
    <FamilyView
      name="Tool Call Lens"
      slug="tool-call-lens"
      family="panel"
      summary="Every tool call an agent made as a bar over time and latency \u2013 mark a window to see its p95, results and calls, and the agent explains what happened"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ToolCallLens;
