import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TokenBudgetProps = {
  runs?: unknown[];
  limit?: number;
  models?: unknown[];
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  formatTokens?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function TokenBudget(props: TokenBudgetProps) {
  return (
    <FamilyView
      name="Token Budget"
      slug="token-budget"
      family="panel"
      summary="How many tokens an agent's runs take against a limit \u2013 the average per run large, every run as a bar in its model's color, the part above the limit in pink"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TokenBudget;
