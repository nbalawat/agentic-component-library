import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type PlanVsActualProps = {
  steps?: unknown[];
  plan?: number;
  deps?: unknown[];
  start?: number;
  now?: number;
  task?: string;
  formatTime?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function PlanVsActual(props: PlanVsActualProps) {
  return (
    <FamilyView
      name="Plan vs Actual"
      slug="plan-vs-actual"
      family="list"
      summary="An agent's plan against what really happens \u2013 every step's bar grows over its dashed planned ghost, overruns turn amber, and the expected finish moves away from the planned one"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default PlanVsActual;
