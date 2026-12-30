import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type BeliefTrailProps = {
  sources?: unknown[];
  expected?: number;
  prior?: number;
  labels?: unknown;
  agent?: unknown;
  question?: string;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function BeliefTrail(props: BeliefTrailProps) {
  return (
    <FamilyView
      name="Belief Trail"
      slug="belief-trail"
      family="panel"
      summary="Watch an agent change its mind source by source \u2013 every source it reads pulls a trail toward yes or no, until it lands on a verdict with how sure it is"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default BeliefTrail;
