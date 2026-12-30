import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AutonomyDialProps = {
  actions?: unknown[];
  level?: unknown;
  defaultLevel?: unknown;
  onLevelChange?: ((...args: any[]) => void);
  pinned?: unknown[];
  defaultPinned?: unknown[];
  onPinnedChange?: ((...args: any[]) => void);
  title?: string;
  subtitle?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AutonomyDial(props: AutonomyDialProps) {
  return (
    <FamilyView
      name="Autonomy Dial"
      slug="autonomy-dial"
      family="panel"
      summary="How much an agent may do on its own \u2013 a three-stop dial, and its real actions gliding between \u201cRuns on its own\u201d and \u201cAsks you first\u201d, with a lock for what always asks"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AutonomyDial;
