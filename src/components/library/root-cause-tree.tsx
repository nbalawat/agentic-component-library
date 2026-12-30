import React from 'react';
import { FamilyView } from './family-view';

export type RootCauseTreeProps = {
  failure?: unknown;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  files?: unknown[];
  gate?: string;
  status?: string;
  verdict?: string;
  evidence?: unknown;
  onAction?: unknown;
  formatTime?: ((...args: any[]) => void);
  title?: string;
  className?: string;
};

export function RootCauseTree(props: RootCauseTreeProps) {
  return (
    <FamilyView
      name="Root Cause Tree"
      slug="root-cause-tree"
      family="tree"
      summary="How an agent finds out why a run failed, as a fault tree \u2013 it checks one hypothesis after another, rules some out, confirms the cause, and the way up to the failure lights up"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RootCauseTree;
