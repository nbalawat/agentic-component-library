import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RunningNowProps = {
  tasks?: unknown[];
  state?: string;
  onPause?: ((...args: any[]) => void);
  onOpen?: ((...args: any[]) => void);
  onOpenAll?: ((...args: any[]) => void);
  defaultOpen?: boolean;
  open?: ((...args: any[]) => void);
  align?: string;
  labels?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function RunningNow(props: RunningNowProps) {
  return (
    <FamilyView
      name="Running Now"
      slug="running-now"
      family="list"
      summary="A live status of background agent tasks for a header or sidebar \u2013 one quiet pill that opens into the tasks with their steps, Pause and Resume, and Open on the ones waiting for you"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RunningNow;
