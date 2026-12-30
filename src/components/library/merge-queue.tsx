import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type MergeQueueProps = {
  branches?: unknown[];
  branchesstatus?: string;
  branchesprogress?: number;
  branchescommits?: number;
  branchescommit?: string;
  branchesconflicts?: number;
  target?: string;
  title?: string;
  onResolve?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function MergeQueue(props: MergeQueueProps) {
  return (
    <FamilyView
      name="Merge Queue"
      slug="merge-queue"
      family="panel"
      summary="Branches waiting to land on main, merged one after the other \u2013 a live graph of every branch with its commits, drawn back into main as it merges"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default MergeQueue;
