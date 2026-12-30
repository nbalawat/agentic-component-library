import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ModelPullProps = {
  model?: unknown;
  layers?: unknown[];
  phase?: string;
  speed?: number;
  eta?: number;
  loaded?: number;
  error?: string;
  onRun?: ((...args: any[]) => void);
  onRetry?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ModelPull(props: ModelPullProps) {
  return (
    <FamilyView
      name="Model Pull"
      slug="model-pull"
      family="panel"
      summary="A local model downloading like ollama pull, only calmer \u2013 each layer fills its own bar with speed and time left, then the digests are checked and it loads until Ready"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ModelPull;
