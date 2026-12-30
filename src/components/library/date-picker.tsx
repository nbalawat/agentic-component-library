import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DatePickerProps = {
  value?: unknown;
  defaultValue?: unknown;
  onChange?: ((...args: any[]) => void);
  min?: unknown;
  max?: unknown;
  isDateDisabled?: ((...args: any[]) => void);
  locale?: string;
  weekStartsOn?: unknown;
  placeholder?: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  size?: string;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  today?: unknown;
  defaultOpen?: boolean;
  arialabel?: string;
  className?: string;
  ref?: unknown;
  children?: React.ReactNode;
};

export function DatePicker(props: DatePickerProps) {
  return (
    <FamilyView
      name="Date Picker"
      slug="date-picker"
      family="field"
      summary="Pick one day in the Text Field's look \u2013 a month in a small card, today marked, days outside min and max or ruled out stay visible, full keyboard control and the locale's own week"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DatePicker;
