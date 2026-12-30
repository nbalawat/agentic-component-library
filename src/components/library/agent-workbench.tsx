import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentWorkbenchProps = {
  user?: unknown;
  agent?: unknown;
  tools?: unknown[];
  WorkbenchToolscope?: unknown;
  WorkbenchTooldetails?: unknown[];
  files?: unknown[];
  steps?: unknown[];
  WorkbenchStepat?: unknown;
  reading?: string;
  done?: boolean;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentWorkbench(props: AgentWorkbenchProps) {
  return (
    <FamilyView
      name="Agent Workbench"
      slug="agent-workbench"
      family="list"
      summary="One agent at work: the person who asked, the agent with a work area, the files it was given and its tools as cards, joined by soft connectors with a light on the one in use"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentWorkbench;
