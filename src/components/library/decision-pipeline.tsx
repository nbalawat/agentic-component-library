import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DecisionPipelineProps = {
  steps?: unknown[];
  runs?: unknown[];
  runsresults?: unknown;
  runsaction?: unknown;
  autoPlay?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function DecisionPipeline(props: DecisionPipelineProps) {
  return (
    <FamilyView
      name="Decision Pipeline"
      slug="decision-pipeline"
      family="list"
      summary="One request through a chain of small, typed model calls \u2013 extract, check, infer, route \u2013 with each value travelling on the line to the next and what the run cost"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DecisionPipeline;
