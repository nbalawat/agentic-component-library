import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type HandoffSwimlanesProps = {
  lanes?: unknown[];
  kind?: string;
  tasks?: unknown[];
  status?: string;
  after?: unknown[];
  title?: string;
  onSelect?: unknown;
  onApprove?: ((...args: any[]) => void);
  laneHeight?: number;
  fitHeight?: number;
  className?: string;
  children?: React.ReactNode;
};

export function HandoffSwimlanes(props: HandoffSwimlanesProps) {
  return (
    <FamilyView
      name="Handoff Swimlanes"
      slug="handoff-swimlanes"
      family="list"
      summary="Who does what in an agent run, and where work changes hands \u2013 a lane per person, agent and tool, handoffs as arrows, approvals as diamonds you can approve in place"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default HandoffSwimlanes;
