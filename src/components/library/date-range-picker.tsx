import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DateRangePickerProps = {
  value?: unknown;
  defaultValue?: unknown;
  onChange?: ((...args: any[]) => void);
  presets?: ((...args: any[]) => void);
  compare?: boolean;
  defaultCompare?: string;
  weekStartsOn?: unknown;
  min?: unknown;
  defaultOpen?: boolean;
  today?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function DateRangePicker(props: DateRangePickerProps) {
  return (
    <FamilyView
      name="Date Range Picker"
      slug="date-range-picker"
      family="field"
      summary="Presets and two calendars with a hover preview, comparison with the previous period or year, full keyboard control"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DateRangePicker;
