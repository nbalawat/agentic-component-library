import React from 'react';
import { FamilyView } from './family-view';

export type AgentFinderProps = {
  agents?: unknown[];
  status?: string;
  progress?: number;
  children?: React.ReactNode;
  FinderFile?: unknown;
  title?: string;
  defaultView?: string;
  onOpen?: ((...args: any[]) => void);
  onSelect?: unknown;
  onAction?: ((...args: any[]) => void);
  onArrange?: unknown;
  className?: string;
};

export function AgentFinder(props: AgentFinderProps) {
  return (
    <FamilyView
      name="Agent Finder"
      slug="agent-finder"
      family="tree"
      summary="A multi-agent run as a macOS Finder window \u2013 every agent a folder, every tool call a document, with Quick Look for what was sent and what came back"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentFinder;
