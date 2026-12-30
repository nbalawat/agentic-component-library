import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ToolAccessMapProps = {
  agents?: unknown[];
  tools?: unknown[];
  agenttools?: unknown[];
  calls?: unknown[];
  status?: string;
  agent?: string;
  defaultAgent?: string;
  onAgentChange?: ((...args: any[]) => void);
  onReplay?: ((...args: any[]) => void);
  formatTime?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ToolAccessMap(props: ToolAccessMapProps) {
  return (
    <FamilyView
      name="Tool Access Map"
      slug="tool-access-map"
      family="list"
      summary="An agent in the middle with every tool it can reach around it \u2013 which ones it used, which failed and which it calls right now; open a tool for its calls and replay one on its own"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ToolAccessMap;
