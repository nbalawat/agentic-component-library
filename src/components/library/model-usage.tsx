import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ModelUsageProps = {
  companies?: unknown[];
  UsageCompanymodels?: unknown[];
  UsageModelusage?: unknown;
  UsageModeltasks?: unknown;
  UsageCompanycolor?: unknown;
  metrics?: unknown;
  title?: string;
  previous?: unknown;
  kinds?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function ModelUsage(props: ModelUsageProps) {
  return (
    <FamilyView
      name="Model Usage"
      slug="model-usage"
      family="list"
      summary="How much each AI company's models were used \u2013 one stacked bar per company with a segment per model, switch between tokens, cost and requests, and see what it all went into"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ModelUsage;
