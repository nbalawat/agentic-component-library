import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ContextRelayProps = {
  instances?: unknown[];
  status?: string;
  used?: unknown;
  tasks?: unknown[];
  kind?: string;
  tags?: unknown;
  handoffs?: unknown[];
  slots?: number;
  warnAt?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ContextRelay(props: ContextRelayProps) {
  return (
    <FamilyView
      name="Context Relay"
      slug="context-relay"
      family="list"
      summary="An agent working through its task queue until its context window runs full, then handing the rest to a fresh instance with a short handoff note"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ContextRelay;
