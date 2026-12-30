import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ScrollAreaProps = {
  orientation?: string;
  type?: string;
  fade?: boolean;
  maxHeight?: unknown;
  viewportRef?: unknown;
  onScroll?: unknown;
  arialabel?: string;
  div?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function ScrollArea(props: ScrollAreaProps) {
  return (
    <FamilyView
      name="Scroll Area"
      slug="scroll-area"
      family="panel"
      summary="A box that scrolls the browser's own way with a slim scrollbar of its own \u2013 it shows on hover and while scrolling, with a draggable thumb, both directions and soft fades"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ScrollArea;
