import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type BlockedOnYouProps = {
  agents?: unknown[];
  spans?: unknown[];
  onResolve?: ((...args: any[]) => void);
  now?: unknown;
  from?: unknown;
  to?: unknown;
  formatTime?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function BlockedOnYou(props: BlockedOnYouProps) {
  return (
    <FamilyView
      name="Blocked on You"
      slug="blocked-on-you"
      family="list"
      summary="Where your agents waited on you today \u2013 lanes of their work with every wait for your approval as a pink stretch that grows until you answer"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default BlockedOnYou;
