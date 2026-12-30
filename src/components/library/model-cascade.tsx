import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ModelCascadeProps = {
  items?: unknown[];
  tier?: string;
  title?: unknown;
  tiers?: unknown[];
  name?: string;
  kind?: string;
  tone?: string;
  latencyMs?: number;
  logo?: React.ReactNode;
  baseline?: string;
  window?: number;
  className?: string;
  children?: React.ReactNode;
};

export function ModelCascade(props: ModelCascadeProps) {
  return (
    <FamilyView
      name="Model Cascade"
      slug="model-cascade"
      family="list"
      summary="A fast model answers first, a large model takes what it isn't sure of and a person the rest \u2013 every request a square in the row where it stopped, with the cost saved"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ModelCascade;
