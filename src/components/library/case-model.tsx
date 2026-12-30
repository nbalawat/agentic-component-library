import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CaseModelProps = {
  cases?: unknown[];
  defaultCase?: string;
  onCaseChange?: ((...args: any[]) => void);
  name?: string;
  detail?: string;
  stages?: unknown[];
  items?: unknown[];
  tasks?: unknown[];
  milestones?: unknown[];
  planned?: unknown[];
  autoApprove?: boolean;
  loop?: boolean;
  onApprove?: ((...args: any[]) => void);
  onPlan?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function CaseModel(props: CaseModelProps) {
  return (
    <FamilyView
      name="Case Model"
      slug="case-model"
      family="list"
      summary="An open case worked by agents and people as a CMMN case plan \u2013 stages, tasks that start once their entry criterion holds, optional tasks someone has to plan, milestones"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CaseModel;
