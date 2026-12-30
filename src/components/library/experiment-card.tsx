import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ExperimentCardProps = {
  title?: string;
  variants?: unknown[];
  metrics?: unknown[];
  metric?: string;
  defaultMetric?: string;
  onMetricChange?: ((...args: any[]) => void);
  winner?: unknown;
  defaultWinner?: unknown;
  onWinnerChange?: unknown;
  status?: unknown;
  note?: string;
  action?: unknown;
  hint?: React.ReactNode;
  trigger?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function ExperimentCard(props: ExperimentCardProps) {
  return (
    <FamilyView
      name="Experiment Card"
      slug="experiment-card"
      family="panel"
      summary="An A/B test in two lines that quietly unfolds on hover \u2013 variants linked to a tiny chart, a metric switch with rolling numbers, and a winner you pick with a click"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ExperimentCard;
