import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TaintFlowProps = {
  participants?: unknown[];
  messages?: unknown[];
  running?: boolean;
  guard?: string;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function TaintFlow(props: TaintFlowProps) {
  return (
    <FamilyView
      name="Taint Flow"
      slug="taint-flow"
      family="panel"
      summary="How a prompt injection spreads through an agent run \u2013 a sequence diagram where everything touched by untrusted content turns red until a guardrail stops it"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TaintFlow;
