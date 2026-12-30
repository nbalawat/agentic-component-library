import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type BillingScheduleProps = {
  title?: string;
  phase?: string;
  currency?: string;
  catalog?: unknown[];
  defaultLines?: unknown[];
  defaultStart?: string;
  onChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function BillingSchedule(props: BillingScheduleProps) {
  return (
    <FamilyView
      name="Billing Schedule"
      slug="billing-schedule"
      family="field"
      summary="Build a billing phase \u2013 start date, duration, products with repeats and timing, discount, minimum and live totals"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default BillingSchedule;
