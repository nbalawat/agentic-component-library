import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AwaySummaryProps = {
  since?: unknown;
  items?: unknown[];
  kind?: string;
  action?: unknown;
  onAction?: ((...args: any[]) => void);
  onDismiss?: ((...args: any[]) => void);
  collapsed?: boolean;
  onCollapsedChange?: ((...args: any[]) => void);
  limit?: number;
  timeStyle?: string;
  now?: unknown;
  labels?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function AwaySummary(props: AwaySummaryProps) {
  return (
    <FamilyView
      name="Away Summary"
      slug="away-summary"
      family="list"
      summary="The \u201cWhile you were away\u201d card for a chat thread \u2013 how long you were gone, what needs you, what failed and what's done, with one action per row"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AwaySummary;
