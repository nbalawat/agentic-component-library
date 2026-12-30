import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ModelFitProps = {
  models?: unknown[];
  machine?: unknown;
  quants?: unknown[];
  quant?: string;
  onQuantChange?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ModelFit(props: ModelFitProps) {
  return (
    <FamilyView
      name="Model Fit"
      slug="model-fit"
      family="panel"
      summary="Which local open-weight models run on your machine \u2013 how much memory each needs, and switching the quantization recolors which ones fit"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ModelFit;
