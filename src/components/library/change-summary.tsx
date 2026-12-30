import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ChangeSummaryProps = {
  changes?: unknown[];
  title?: string;
  period?: string;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

export function ChangeSummary(props: ChangeSummaryProps) {
  return (
    <FamilyView
      name="Change Summary"
      slug="change-summary"
      family="panel"
      summary="What moved since last time \u2013 one metric per row with a colored trend"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ChangeSummary;
