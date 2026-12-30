import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RatingProps = {
  variant?: string;
  value?: unknown;
  defaultValue?: unknown;
  onValueChange?: ((...args: any[]) => void);
  max?: number;
  allowClear?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  size?: string;
  getValueLabel?: ((...args: any[]) => void);
  labels?: unknown;
  name?: string;
  div?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function Rating(props: RatingProps) {
  return (
    <FamilyView
      name="Rating"
      slug="rating"
      family="field"
      summary="Stars or thumbs up and down for an AI answer \u2013 hover previews, a press sets it and a second press clears it, arrows in one tab stop, read-only with halves ('4.5 out of 5')"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Rating;
