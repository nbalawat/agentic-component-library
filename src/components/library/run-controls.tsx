import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RunControlsProps = {
  agent?: unknown;
  prompt?: string;
  answer?: string;
  status?: string;
  steers?: unknown[];
  queue?: unknown[];
  mode?: string;
  permission?: string;
  context?: number;
  took?: number;
  onSend?: ((...args: any[]) => void);
  onUnqueue?: ((...args: any[]) => void);
  onStop?: ((...args: any[]) => void);
  placeholder?: string;
  className?: string;
  children?: React.ReactNode;
};

export function RunControls(props: RunControlsProps) {
  return (
    <FamilyView
      name="Run Controls"
      slug="run-controls"
      family="panel"
      summary="Every control a running agent needs, in one composer \u2013 stop it, resume from the word it stopped at, retry, steer it mid-answer or queue what's next, with Chat or Act"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RunControls;
