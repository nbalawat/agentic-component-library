import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentCursorsProps = {
  agents?: unknown[];
  blocks?: unknown[];
  cursors?: unknown;
  comments?: unknown[];
  onResolveComment?: ((...args: any[]) => void);
  onReply?: ((...args: any[]) => void);
  height?: number;
  tabs?: ((...args: any[]) => void);
  agentscost?: number;
  agentstint?: string;
  formatCost?: ((...args: any[]) => void);
  suggestions?: unknown[];
  onAccept?: ((...args: any[]) => void);
  onAcceptAll?: ((...args: any[]) => void);
  following?: unknown;
  title?: string;
  className?: string;
  acceptSuggestion?: ((...args: any[]) => void);
  children?: React.ReactNode;
};

export function AgentCursors(props: AgentCursorsProps) {
  return (
    <FamilyView
      name="Agent Cursors"
      slug="agent-cursors"
      family="list"
      summary="Agents working in a document like teammates in a multiplayer editor \u2013 live pointers with names, suggestions typed letter by letter and comments beside the page"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentCursors;
