import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type FanOutGridProps = {
  tasks?: unknown[];
  status?: string;
  start?: number;
  attempts?: number;
  job?: string;
  workers?: number;
  now?: number;
  onRetry?: ((...args: any[]) => void);
  onSelect?: unknown;
  formatCost?: ((...args: any[]) => void);
  title?: string;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

export function FanOutGrid(props: FanOutGridProps) {
  return (
    <FamilyView
      name="Fan-out Grid"
      slug="fan-out-grid"
      family="list"
      summary="One agent hands a big job to many workers \u2013 every task a cell on a live grid that fills in as they get through it, with retries, failures, cost and the time left"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default FanOutGrid;
