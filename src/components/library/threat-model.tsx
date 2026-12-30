import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ThreatModelProps = {
  name?: string;
  nodes?: unknown[];
  boundaries?: unknown[];
  flows?: unknown[];
  trace?: unknown[];
  pace?: number;
  onResolve?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function ThreatModel(props: ThreatModelProps) {
  return (
    <FamilyView
      name="Threat Model"
      slug="threat-model"
      family="panel"
      summary="Where an agent's data goes, as a data-flow diagram with trust boundaries \u2013 every flow says what it carries, and personal data leaving unredacted turns red with its fix"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ThreatModel;
