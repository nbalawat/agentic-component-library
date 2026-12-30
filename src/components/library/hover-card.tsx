import React from 'react';
import { FamilyView } from './family-view';

export type HoverCardProps = {
  content?: React.ReactNode;
  children?: React.ReactNode;
  side?: string;
  align?: string;
  offset?: number;
  openDelay?: number;
  closeDelay?: number;
  width?: unknown;
  open?: ((...args: any[]) => void);
  disabled?: boolean;
  className?: string;
};

export function HoverCard(props: HoverCardProps) {
  return (
    <FamilyView
      name="Hover Card"
      slug="hover-card"
      family="overlay"
      summary="A preview of what a link or name points to \u2013 opens after a short rest of the pointer or on keyboard focus, stays while you move into it, never on touch, flips to stay on screen"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default HoverCard;
