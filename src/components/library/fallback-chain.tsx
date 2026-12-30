import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type FallbackChainProps = {
  attempts?: unknown[];
  title?: string;
  route?: string;
  request?: unknown;
  response?: unknown;
  now?: number;
  onRetry?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function FallbackChain(props: FallbackChainProps) {
  return (
    <FamilyView
      name="Fallback Chain"
      slug="fallback-chain"
      family="panel"
      summary="One request finding a model that answers, as a flow diagram \u2013 it branches to each model in fallback order, failed branches break red, the one that answers runs on to the response"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default FallbackChain;
