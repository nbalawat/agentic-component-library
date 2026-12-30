import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type MemoryPanelProps = {
  memories?: unknown[];
  onChange?: ((...args: any[]) => void);
  onAdd?: ((...args: any[]) => void);
  onEdit?: ((...args: any[]) => void);
  onPause?: ((...args: any[]) => void);
  onForget?: ((...args: any[]) => void);
  onRestore?: ((...args: any[]) => void);
  enabled?: boolean;
  defaultEnabled?: boolean;
  onEnabledChange?: ((...args: any[]) => void);
  categories?: unknown[];
  title?: string;
  maxHeight?: number;
  undoFor?: number;
  addedSource?: string;
  action?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function MemoryPanel(props: MemoryPanelProps) {
  return (
    <FamilyView
      name="Memory Panel"
      slug="memory-panel"
      family="panel"
      summary="What the assistant remembers about you, grouped and editable \u2013 a master switch, category filters, and on every memory edit in place, pause or forget with Undo on the tray"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default MemoryPanel;
