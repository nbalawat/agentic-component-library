import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ToolActivityProps = {
  tools?: unknown[];
  days?: unknown[];
  unit?: string;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function ToolActivity(props: ToolActivityProps) {
  return (
    <FamilyView
      name="Tool Activity"
      slug="tool-activity"
      family="panel"
      summary="Which tools an agent used, day by day, as a field of dots \u2013 each lights up in its tool's color, the stronger the busier, with today's calls and the total on top"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ToolActivity;
