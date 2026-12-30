import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentSequenceProps = {
  participants?: unknown[];
  SeqParticipantkind?: string;
  SeqParticipantlogo?: unknown;
  SeqParticipantmodel?: unknown;
  messages?: unknown[];
  SeqMessagekind?: string;
  SeqMessagestatus?: string;
  SeqMessageat?: number;
  SeqMessageframe?: string;
  SeqMessagedetail?: string;
  title?: string;
  running?: boolean;
  times?: boolean;
  onSelect?: unknown;
  formatTime?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentSequence(props: AgentSequenceProps) {
  return (
    <FamilyView
      name="Agent Sequence"
      slug="agent-sequence"
      family="panel"
      summary="One agent run as a sequence diagram \u2013 a lifeline for you, every agent and every tool, with calls solid, replies dashed and parallel or retried messages in frames"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentSequence;
