import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentQueueProps = {
  jobs?: unknown[];
  kind?: string;
  status?: string;
  priority?: string;
  progress?: number;
  workers?: unknown[];
  now?: number;
  rateLimits?: unknown[];
  paused?: ((...args: any[]) => void);
  onConcurrencyChange?: ((...args: any[]) => void);
  minConcurrency?: number;
  backpressure?: number;
  window?: number;
  totals?: unknown;
  openId?: unknown;
  onOpenChange?: unknown;
  onPromote?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentQueue(props: AgentQueueProps) {
  return (
    <FamilyView
      name="Agent Queue"
      slug="agent-queue"
      family="panel"
      summary="The work waiting for your agents, and how fast it moves \u2013 jobs glide into worker slots and land in Done or Failed, while a depth chart shows the backlog build up and drain"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentQueue;
