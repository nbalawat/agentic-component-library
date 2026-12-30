import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DecisionTableProps = {
  name?: string;
  inputs?: unknown[];
  outputs?: unknown[];
  rules?: unknown[];
  hitPolicy?: string;
  request?: unknown;
  agent?: unknown;
  version?: string;
  history?: unknown[];
  onPick?: ((...args: any[]) => void);
  onDecide?: ((...args: any[]) => void);
  pace?: number;
  className?: string;
  children?: React.ReactNode;
};

export function DecisionTable(props: DecisionTableProps) {
  return (
    <FamilyView
      name="Decision Table"
      slug="decision-table"
      family="panel"
      summary="An agent deciding by a DMN decision table \u2013 the request on top, rules below checked row by row until the matching rule lights up with its outputs"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DecisionTable;
