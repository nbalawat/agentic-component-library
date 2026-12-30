import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type InferenceTraceProps = {
  model?: unknown;
  steps?: unknown[];
  now?: number;
  span?: number;
  firstToken?: number;
  tokens?: number;
  speed?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function InferenceTrace(props: InferenceTraceProps) {
  return (
    <FamilyView
      name="Inference Trace"
      slug="inference-trace"
      family="list"
      summary="One request to a local model as a waterfall \u2013 loading, prefill, decode and streaming on one time axis, with time to first token and tokens per second"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default InferenceTrace;
