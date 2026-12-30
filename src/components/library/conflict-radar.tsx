import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ConflictRadarProps = {
  agents?: unknown[];
  files?: unknown[];
  title?: string;
  resolved?: unknown;
  onResolve?: ((...args: any[]) => void);
  onMerge?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function ConflictRadar(props: ConflictRadarProps) {
  return (
    <FamilyView
      name="Conflict Radar"
      slug="conflict-radar"
      family="list"
      summary="Agents on their own branches at once, and where they collide \u2013 a row per file, a column per agent, each one's way in a sentence to pick from, and Merge once all are settled"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ConflictRadar;
