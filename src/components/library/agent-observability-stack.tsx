import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentObservabilityStackProps = {
  signals?: unknown[];
  signalview?: unknown;
  signalvalue?: string;
  signalfacts?: unknown[];
  signalagent?: unknown;
  signalcolor?: unknown;
  autoPlay?: boolean;
  interval?: number;
  label?: string;
  onChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentObservabilityStack(props: AgentObservabilityStackProps) {
  return (
    <FamilyView
      name="Agent Observability Stack"
      slug="agent-observability-stack"
      family="panel"
      summary="What your agents are doing, one card at a time \u2013 handoffs, errors, subagents, context, health and spend, each strip opening into its own small live view"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentObservabilityStack;
