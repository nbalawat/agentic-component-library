import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RunWindowProps = {
  range?: unknown;
  start?: number;
  now?: number;
  onChange?: ((...args: any[]) => void);
  step?: number;
  agent?: unknown;
  label?: string;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function RunWindow(props: RunWindowProps) {
  return (
    <FamilyView
      name="Run Window"
      slug="run-window"
      family="panel"
      summary="When an agent may run, as a block on a time ruler with its pixel mark and a thin line for now \u2013 drag the window or its grips to move it"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RunWindow;
