import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ConfidenceGateProps = {
  decisions?: unknown[];
  score?: number;
  correct?: boolean;
  title?: unknown;
  model?: unknown;
  auto?: unknown;
  review?: unknown;
  threshold?: number;
  onThresholdChange?: ((...args: any[]) => void);
  min?: number;
  window?: number;
  className?: string;
  children?: React.ReactNode;
};

export function ConfidenceGate(props: ConfidenceGateProps) {
  return (
    <FamilyView
      name="Confidence Gate"
      slug="confidence-gate"
      family="panel"
      summary="Where to draw the line between what an AI decides on its own and what a person checks \u2013 every decision on a score scale, and a threshold you drag across them"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ConfidenceGate;
