import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DecisionInboxProps = {
  decisions?: unknown[];
  onDecide?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function DecisionInbox(props: DecisionInboxProps) {
  return (
    <FamilyView
      name="Decision Inbox"
      slug="decision-inbox"
      family="panel"
      summary="Open decisions with two quick answers each \u2013 answered ones confirm and fold away"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DecisionInbox;
