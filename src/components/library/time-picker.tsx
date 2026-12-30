import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TimePickerProps = {
  value?: unknown;
  defaultValue?: unknown;
  onChange?: unknown;
  step?: number;
  min?: string;
  max?: string;
  hourCycle?: unknown;
  locale?: string;
  placeholder?: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  size?: string;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  arialabel?: string;
  className?: string;
  ref?: unknown;
  children?: React.ReactNode;
};

export function TimePicker(props: TimePickerProps) {
  return (
    <FamilyView
      name="Time Picker"
      slug="time-picker"
      family="field"
      summary="A time of day you type or pick \u2013 a list every few minutes with a gliding highlight, 12 or 24 hours by locale, min and max, and typing that understands 930, 9:30 pm or 21.30"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TimePicker;
