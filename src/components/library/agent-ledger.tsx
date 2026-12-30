import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentLedgerProps = {
  entries?: unknown[];
  change?: unknown;
  dependsOn?: unknown[];
  reversible?: boolean;
  agent?: string;
  now?: number;
  undone?: unknown[];
  onUndo?: ((...args: any[]) => void);
  pointAt?: unknown;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentLedger(props: AgentLedgerProps) {
  return (
    <FamilyView
      name="Agent Ledger"
      slug="agent-ledger"
      family="panel"
      summary="Everything an agent changed in your systems, each change with an undo \u2013 pointing at Undo shows what builds on it and what can't be taken back"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentLedger;
