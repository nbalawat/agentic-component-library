import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TipsPanelProps = {
  tips?: unknown[];
  title?: string;
  onClose?: ((...args: any[]) => void);
  closeLabel?: string;
  className?: string;
  children?: React.ReactNode;
};

export function TipsPanel(props: TipsPanelProps) {
  return (
    <FamilyView
      name="Tips Panel"
      slug="tips-panel"
      family="panel"
      summary="Grid of short tips with one action each \u2013 taken tips turn into a done state"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TipsPanel;
