import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type FlowBuilderProps = {
  name?: string;
  steps?: unknown[];
  kind?: string;
  icon?: string;
  templates?: unknown[];
  triggers?: unknown[];
  status?: unknown;
  selected?: unknown;
  onRun?: ((...args: any[]) => void);
  height?: number;
  className?: string;
  children?: React.ReactNode;
};

export function FlowBuilder(props: FlowBuilderProps) {
  return (
    <FamilyView
      name="Flow Builder"
      slug="flow-builder"
      family="list"
      summary="An automation drawn as a top-down flow you build in place \u2013 a + on every line adds a step, If / else forks into named paths, and a test run sends a light down the line"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default FlowBuilder;
