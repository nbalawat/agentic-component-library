import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type WorkflowRunTimelineProps = {
  runs?: unknown[];
  title?: string;
  from?: unknown;
  to?: unknown;
  now?: number;
  labels?: unknown;
  onShift?: unknown;
  onOpen?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function WorkflowRunTimeline(props: WorkflowRunTimelineProps) {
  return (
    <FamilyView
      name="Workflow Run Timeline"
      slug="workflow-run-timeline"
      family="panel"
      summary="The runs of an automation on a time axis \u2013 each run a track with its phases as colored segments, a now line, and the approvals still waiting on a person"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default WorkflowRunTimeline;
