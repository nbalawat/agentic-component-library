import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TokenFlowProps = {
  sources?: unknown[];
  models?: unknown[];
  outcomes?: unknown[];
  links?: unknown[];
  previous?: unknown;
  unit?: string;
  defaultUnit?: string;
  onUnitChange?: ((...args: any[]) => void);
  streaming?: boolean;
  title?: string;
  height?: number;
  className?: string;
  children?: React.ReactNode;
};

export function TokenFlow(props: TokenFlowProps) {
  return (
    <FamilyView
      name="Token Flow"
      slug="token-flow"
      family="panel"
      summary="Where an agent's tokens and cost go, as a Sankey diagram of cards \u2013 system prompt, tool results and memory flow into the models and on into answered, retried or cancelled"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TokenFlow;
