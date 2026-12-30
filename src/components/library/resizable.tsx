import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ResizableProps = {
  ResizablePanelGroup?: string;
  ResizablePanel?: number;
  ResizableHandle?: boolean;
  div?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function Resizable(props: ResizableProps) {
  return (
    <FamilyView
      name="Resizable"
      slug="resizable"
      family="panel"
      summary="Panes side by side or stacked with a line between them you can drag \u2013 sizes in percent, minimum and maximum sizes, panes that fold away, and full keyboard control on the handle"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Resizable;
