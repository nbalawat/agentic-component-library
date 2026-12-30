import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RunTransitProps = {
  from?: unknown;
  progress?: number;
  eta?: number;
  took?: number;
  status?: string;
  agent?: unknown;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function RunTransit(props: RunTransitProps) {
  return (
    <FamilyView
      name="Run Transit"
      slug="run-transit"
      family="panel"
      summary="An agent carrying a job from one place to another like a flight on its way \u2013 where it comes from, where it goes, the time left and a bar its pixel mark rides on"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RunTransit;
