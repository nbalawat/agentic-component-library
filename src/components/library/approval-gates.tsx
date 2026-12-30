import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ApprovalGatesProps = {
  gates?: unknown[];
  task?: string;
  live?: boolean;
  onDecide?: unknown;
  title?: string;
  className?: string;
  ApprovalGate?: unknown;
  children?: React.ReactNode;
};

export function ApprovalGates(props: ApprovalGatesProps) {
  return (
    <FamilyView
      name="Approval Gates"
      slug="approval-gates"
      family="panel"
      summary="The approval requests of an agent run as a stack of cards \u2013 the one to decide now on top with the diff or arguments, approve, reject or change it, then the next rises"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ApprovalGates;
