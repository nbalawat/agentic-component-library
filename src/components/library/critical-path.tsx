import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CriticalPathProps = {
  lanes?: unknown[];
  spans?: unknown[];
  kind?: string;
  deps?: unknown[];
  start?: number;
  title?: string;
  step?: number;
  hint?: unknown;
  onChange?: ((...args: any[]) => void);
  formatDuration?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function CriticalPath(props: CriticalPathProps) {
  return (
    <FamilyView
      name="Critical Path"
      slug="critical-path"
      family="list"
      summary="An agent run's spans on a timeline, one lane per agent \u2013 the critical path that decides when the run ends in full tint, and drag a span to see a what-if"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CriticalPath;
