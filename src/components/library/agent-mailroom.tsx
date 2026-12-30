import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentMailroomProps = {
  mail?: unknown[];
  teams?: unknown[];
  dispatcher?: unknown;
  limit?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentMailroom(props: AgentMailroomProps) {
  return (
    <FamilyView
      name="Agent Mailroom"
      slug="agent-mailroom"
      family="panel"
      summary="Incoming mail, chats and tickets sort themselves \u2013 a dispatcher agent reads each one and sends it down a line to the team on your board that takes it, or to you when unsure"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentMailroom;
