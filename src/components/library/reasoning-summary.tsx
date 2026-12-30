import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ReasoningSummaryProps = {
  steps?: unknown[];
  ReasonStepkind?: unknown;
  ReasonStepms?: unknown;
  ReasonStepmodel?: string;
  models?: unknown[];
  ReasonModeleffort?: string;
  ReasonModelprovider?: unknown;
  sources?: unknown;
  running?: boolean;
  estimate?: number;
  kinds?: unknown;
  agent?: unknown;
  defaultOpen?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function ReasoningSummary(props: ReasoningSummaryProps) {
  return (
    <FamilyView
      name="Reasoning Summary"
      slug="reasoning-summary"
      family="list"
      summary="How an agent spent its time on one answer, in one small card \u2013 a bar with a segment per step, the time per kind, the models that took part and the sources it searched"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ReasoningSummary;
