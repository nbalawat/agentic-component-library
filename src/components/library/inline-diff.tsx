import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type InlineDiffProps = {
  original?: string;
  suggested?: string;
  changes?: unknown[];
  onChange?: ((...args: any[]) => void);
  onDone?: ((...args: any[]) => void);
  label?: string;
  ref?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function InlineDiff(props: InlineDiffProps) {
  return (
    <FamilyView
      name="Inline Diff"
      slug="inline-diff"
      family="panel"
      summary="AI edits to prose shown inline \u2013 struck and added words you accept or reject one by one, with keys, a popover and undo"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default InlineDiff;
