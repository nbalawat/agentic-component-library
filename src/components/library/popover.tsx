import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type PopoverProps = {
  open?: boolean;
  onClose?: ((...args: any[]) => void);
  side?: string;
  align?: string;
  offset?: number;
  anchor?: unknown;
  title?: React.ReactNode;
  description?: React.ReactNode;
  width?: unknown;
  focusOnOpen?: boolean;
  unstyled?: boolean;
  role?: string;
  div?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function Popover(props: PopoverProps) {
  return (
    <FamilyView
      name="Popover"
      slug="popover"
      family="overlay"
      summary="A small floating card attached to its trigger \u2013 a title and quiet line, any content, flips to stay on screen, closes on a press outside or Escape and hands the focus back"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Popover;
