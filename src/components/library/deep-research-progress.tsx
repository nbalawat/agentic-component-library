import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DeepResearchProgressProps = {
  question?: string;
  sources?: unknown[];
  sections?: unknown[];
  agent?: unknown;
  elapsed?: number;
  status?: string;
  onStop?: ((...args: any[]) => void);
  onDeeper?: ((...args: any[]) => void);
  onOpen?: ((...args: any[]) => void);
  rows?: number;
  className?: string;
  children?: React.ReactNode;
};

export function DeepResearchProgress(props: DeepResearchProgressProps) {
  return (
    <FamilyView
      name="Deep Research Progress"
      slug="deep-research-progress"
      family="panel"
      summary="An agent researching a question \u2013 the sources it finds on the left, the report taking shape section by section on the right, a line running from each source to the section it feeds"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DeepResearchProgress;
