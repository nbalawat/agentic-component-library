import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ReactionBarProps = {
  reactions?: unknown;
  onReact?: ((...args: any[]) => void);
  actions?: unknown[];
  className?: string;
  children?: React.ReactNode;
};

export function ReactionBar(props: ReactionBarProps) {
  return (
    <FamilyView
      name="Reaction Bar"
      slug="reaction-bar"
      family="button"
      summary="Like, comment, repost and share in one pill \u2013 icons pop and fill, counts roll in digit by digit"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ReactionBar;
