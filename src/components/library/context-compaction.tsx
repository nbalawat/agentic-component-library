import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ContextCompactionProps = {
  entries?: unknown[];
  limit?: number;
  threshold?: number;
  compacting?: unknown[];
  title?: string;
  model?: string;
  onCompact?: ((...args: any[]) => void);
  rows?: number;
  className?: string;
  children?: React.ReactNode;
};

export function ContextCompaction(props: ContextCompactionProps) {
  return (
    <FamilyView
      name="Context Compaction"
      slug="context-compaction"
      family="panel"
      summary="An agent's context window filling up and being compacted \u2013 a bar of slices as wide as their tokens, folding into one summary row, or by hand with Compact now"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ContextCompaction;
