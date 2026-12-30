import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type HandoffRequestProps = {
  customer?: string;
  topic?: string;
  icon?: React.ReactNode;
  ticket?: unknown;
  channel?: string;
  channelIcon?: React.ReactNode;
  waitingSince?: unknown;
  agents?: unknown[];
  taken?: boolean;
  onTakeOver?: ((...args: any[]) => void);
  onHandBack?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function HandoffRequest(props: HandoffRequestProps) {
  return (
    <FamilyView
      name="Handoff Request"
      slug="handoff-request"
      family="list"
      summary="A conversation your agents handed to a person \u2013 who is waiting and for how long, the agents that tried, and one button to take it over and hand it back"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default HandoffRequest;
