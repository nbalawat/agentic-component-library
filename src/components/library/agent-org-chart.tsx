import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentOrgChartProps = {
  nodes?: unknown[];
  escalations?: unknown[];
  onApprove?: ((...args: any[]) => void);
  onReply?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentOrgChart(props: AgentOrgChartProps) {
  return (
    <FamilyView
      name="Agent Org Chart"
      slug="agent-org-chart"
      family="chart"
      summary="An org chart of people and AI agents \u2013 people own agents, reporting lines run between them, and an escalation travels up to the person who owns the agent"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentOrgChart;
