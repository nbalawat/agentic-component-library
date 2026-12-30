import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ModelRouterProps = {
  models?: unknown[];
  RouterModel?: unknown;
  strategies?: unknown[];
  live?: unknown;
  version?: number;
  environment?: string;
  onDeploy?: ((...args: any[]) => void);
  onChange?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ModelRouter(props: ModelRouterProps) {
  return (
    <FamilyView
      name="Model Router"
      slug="model-router"
      family="panel"
      summary="How a gateway splits its traffic across AI models \u2013 streaks of light into each model's line, as wide as its share; pick Cost, Balanced or Quality and the split and price change"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ModelRouter;
