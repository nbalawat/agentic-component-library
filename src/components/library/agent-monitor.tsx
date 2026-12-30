import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentMonitorProps = {
  state?: string;
  agent?: unknown;
  steps?: unknown[];
  icon?: React.ReactNode;
  tool?: string;
  kind?: string;
  current?: unknown;
  since?: number;
  pausedFor?: number;
  cost?: number;
  ask?: unknown;
  outcome?: unknown;
  error?: string;
  onAllow?: ((...args: any[]) => void);
  onPause?: ((...args: any[]) => void);
  onRetry?: ((...args: any[]) => void);
  onOpenLog?: ((...args: any[]) => void);
  defaultFolded?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function AgentMonitor(props: AgentMonitorProps) {
  return (
    <FamilyView
      name="Agent Monitor"
      slug="agent-monitor"
      family="list"
      summary="One agent at work, as a card \u2013 its current step with a clock and the bill so far, the finished steps with each tool's logo, and the exact command when it needs your OK"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentMonitor;
