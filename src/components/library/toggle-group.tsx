import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ToggleGroupProps = {
  items?: unknown[];
  type?: string;
  value?: unknown;
  defaultValue?: unknown;
  onChange?: ((...args: any[]) => void);
  variant?: string;
  size?: string;
  disabled?: boolean;
  arialabel?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ToggleGroup(props: ToggleGroupProps) {
  return (
    <FamilyView
      name="Toggle Group"
      slug="toggle-group"
      family="button"
      summary="A row of toggle buttons \u2013 several on at once or one that can be cleared, labels or icons, a tray or separate chips, one tab stop with arrow keys"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ToggleGroup;
