import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type SegmentedControlProps = {
  options?: unknown[];
  value?: string;
  defaultValue?: string;
  onChange?: ((...args: any[]) => void);
  size?: string;
  variant?: string;
  fullWidth?: boolean;
  kind?: string;
  disabled?: boolean;
  arialabel?: string;
  className?: string;
  children?: React.ReactNode;
};

export function SegmentedControl(props: SegmentedControlProps) {
  return (
    <FamilyView
      name="Segmented Control"
      slug="segmented-control"
      family="panel"
      summary="Switch between two to six options \u2013 a raised pill or underline that glides, stretches a little and can be dragged across, with icons, counts and badges"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default SegmentedControl;
