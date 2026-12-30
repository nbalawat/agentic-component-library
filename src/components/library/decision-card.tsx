import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DecisionCardProps = {
  decisions?: unknown[];
  onDecide?: ((...args: any[]) => void);
  onLater?: ((...args: any[]) => void);
  defaultFolded?: boolean;
  reveal?: number;
  labels?: unknown;
  className?: string;
  Decision?: unknown;
  children?: React.ReactNode;
};

export function DecisionCard(props: DecisionCardProps) {
  return (
    <FamilyView
      name="Decision Card"
      slug="decision-card"
      family="panel"
      summary="An agent's question, asked the way Claude asks one \u2013 its own card above the chat composer with numbered options, Approve / Decline, previews and a row for your own words"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DecisionCard;
