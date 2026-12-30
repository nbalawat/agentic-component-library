import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type PetriNetProps = {
  name?: string;
  places?: unknown[];
  transitions?: unknown[];
  run?: unknown;
  loop?: boolean;
  pace?: number;
  onFire?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function PetriNet(props: PetriNetProps) {
  return (
    <FamilyView
      name="Petri Net"
      slug="petri-net"
      family="panel"
      summary="Agents working in parallel and waiting on each other, as a Petri net \u2013 tokens in places, steps that fire only when every input is ready, a person's step waiting for approval"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default PetriNet;
