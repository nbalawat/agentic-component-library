import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentRouterProps = {
  router?: unknown;
  agents?: unknown[];
  requests?: unknown[];
  tags?: unknown;
  status?: string;
  channel?: string;
  confidence?: unknown;
  layout?: string;
  modelLogo?: React.ReactNode;
  max?: number;
  onReroute?: ((...args: any[]) => void);
  onSelect?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentRouter(props: AgentRouterProps) {
  return (
    <FamilyView
      name="Agent Router"
      slug="agent-router"
      family="list"
      summary="A router agent sorting incoming requests to the agents that handle them \u2013 a light runs to the chosen agent with a confidence, and unsure requests go to a person"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentRouter;
