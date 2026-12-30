import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentTrailProps = {
  steps?: unknown[];
  title?: string;
  agent?: unknown;
  state?: string;
  duration?: unknown;
  status?: unknown;
  gate?: boolean;
  tool?: unknown;
  substeps?: unknown[];
  expanded?: ((...args: any[]) => void);
  onApprove?: ((...args: any[]) => void);
  onDecline?: ((...args: any[]) => void);
  ask?: string;
  labels?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function AgentTrail(props: AgentTrailProps) {
  return (
    <FamilyView
      name="Agent Trail"
      slug="agent-trail"
      family="list"
      summary="The steps an agent works through, as one quiet trail \u2013 done steps with their time, the current one branching into live sub-steps, approvals waiting with a dashed ring"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentTrail;
