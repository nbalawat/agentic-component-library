import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type HandoffRelayProps = {
  agents?: unknown[];
  events?: unknown[];
  logo?: React.ReactNode;
  cost?: number;
  formatCost?: ((...args: any[]) => void);
  logoFill?: boolean;
  to?: string;
  end?: string;
  doing?: string;
  color?: string;
  task?: string;
  time?: number;
  autoPlay?: boolean;
  speed?: number;
  onHandoff?: ((...args: any[]) => void);
  onFinish?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function HandoffRelay(props: HandoffRelayProps) {
  return (
    <FamilyView
      name="Handoff Relay"
      slug="handoff-relay"
      family="list"
      summary="One task passed from agent to agent like a baton, played back live \u2013 every agent a tile with its pixel mark that fills in as the baton travels, and a log of the run"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default HandoffRelay;
