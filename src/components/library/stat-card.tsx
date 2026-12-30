import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type StatCardProps = {
  label?: string;
  value?: unknown;
  format?: ((...args: any[]) => void);
  change?: number;
  changeFormat?: ((...args: any[]) => void);
  changeLabel?: string;
  lowerIsBetter?: boolean;
  icon?: React.ReactNode;
  chart?: React.ReactNode;
  layout?: string;
  footer?: React.ReactNode;
  loading?: boolean;
  href?: string;
  onClick?: ((...args: any[]) => void);
  hitProps?: unknown;
  action?: React.ReactNode;
  selected?: boolean;
  className?: string;
  style?: unknown;
  uistatskelh?: unknown;
  children?: React.ReactNode;
};

export function StatCard(props: StatCardProps) {
  return (
    <FamilyView
      name="Stat Card"
      slug="stat-card"
      family="panel"
      summary="One number with its label, how it changed \u2013 green or red, lower can be better \u2013 and room for a chart below or beside it; numbers roll, the card can be a link"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default StatCard;
