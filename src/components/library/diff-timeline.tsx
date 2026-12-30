import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DiffTimelineProps = {
  agent?: unknown;
  context?: string;
  edits?: unknown[];
  elapsed?: number;
  live?: boolean;
  duration?: number;
  maxRows?: number;
  className?: string;
  children?: React.ReactNode;
};

export function DiffTimeline(props: DiffTimelineProps) {
  return (
    <FamilyView
      name="Diff Timeline"
      slug="diff-timeline"
      family="panel"
      summary="What an agent changed in a pull request, edit by edit \u2013 lines added and removed as two lines laid over each other, a diff bar per file, and every edit's diff on hover"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DiffTimeline;
