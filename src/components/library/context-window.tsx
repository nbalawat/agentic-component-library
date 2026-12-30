import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ContextWindowProps = {
  parts?: unknown[];
  limit?: number;
  title?: string;
  model?: string;
  modelIcon?: React.ReactNode;
  onRemoveItem?: ((...args: any[]) => void);
  onCompact?: ((...args: any[]) => void);
  action?: ((...args: any[]) => void);
  warnAt?: number;
  cells?: number;
  columns?: number;
  className?: string;
  children?: React.ReactNode;
};

export function ContextWindow(props: ContextWindowProps) {
  return (
    <FamilyView
      name="Context Window"
      slug="context-window"
      family="panel"
      summary="What fills the model's context, as a field of cells \u2013 hover a part to light it up, remove files, and compact the conversation while its cells shimmer and clear"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ContextWindow;
