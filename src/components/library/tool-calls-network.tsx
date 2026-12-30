import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ToolCallsNetworkProps = {
  calls?: unknown[];
  kind?: string;
  start?: number;
  phases?: unknown;
  request?: unknown;
  retries?: unknown[];
  agents?: unknown[];
  now?: number;
  startedAt?: number;
  live?: boolean;
  openId?: unknown;
  rows?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ToolCallsNetwork(props: ToolCallsNetworkProps) {
  return (
    <FamilyView
      name="Tool Calls Network"
      slug="tool-calls-network"
      family="list"
      summary="Every LLM and tool call of an agent run as rows, like the Network tab of DevTools \u2013 a waterfall per call, filters, sorting, and each call's request, response and retries as JSON"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ToolCallsNetwork;
