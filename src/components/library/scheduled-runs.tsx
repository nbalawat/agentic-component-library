import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ScheduledRunsProps = {
  tasks?: unknown[];
  usage?: number;
  days?: unknown;
  sessions?: unknown[];
  now?: unknown;
  limit?: number;
  minPiece?: number;
  agents?: unknown[];
  defaultMode?: string;
  autoRun?: unknown;
  loop?: boolean;
  title?: string;
  onScheduled?: ((...args: any[]) => void);
  onPlace?: ((...args: any[]) => void);
  onMove?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function ScheduledRuns(props: ScheduledRunsProps) {
  return (
    <FamilyView
      name="Scheduled Runs"
      slug="scheduled-runs"
      family="list"
      summary="Agent tasks sorted into a week of sessions \u2013 each session has a usage limit, small tasks fill the gaps and big ones are split across sessions"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ScheduledRuns;
