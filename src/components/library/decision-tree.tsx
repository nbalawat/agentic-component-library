import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DecisionTreeProps = {
  decisions?: unknown[];
  options?: unknown[];
  effects?: unknown[];
  risk?: string;
  onChoose?: ((...args: any[]) => void);
  allowOther?: boolean;
  ref?: unknown;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function DecisionTree(props: DecisionTreeProps) {
  return (
    <FamilyView
      name="Decision Tree"
      slug="decision-tree"
      family="tree"
      summary="An agent stuck on a decision lays out its options as a tree \u2013 consequences of each branch, risky ones marked, its pick highlighted \u2013 and you choose a path or write your own"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DecisionTree;
