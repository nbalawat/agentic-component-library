import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RewindBranchesProps = {
  title?: string;
  branches?: unknown[];
  tasks?: unknown[];
  checkpoints?: unknown[];
  result?: unknown;
  agentId?: string;
  contextLimit?: number;
  speed?: number;
  autoPlay?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function RewindBranches(props: RewindBranchesProps) {
  return (
    <FamilyView
      name="Rewind Branches"
      slug="rewind-branches"
      family="list"
      summary="An agent run with checkpoints, drawn like a git graph \u2013 rewind to one and the run forks into a new attempt while the old future stays as a gray dashed line"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RewindBranches;
