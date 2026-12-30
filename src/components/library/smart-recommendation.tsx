import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type SmartRecommendationProps = {
  options?: unknown[];
  onAccept?: ((...args: any[]) => void);
  onUndo?: ((...args: any[]) => void);
  defaultOpen?: boolean;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function SmartRecommendation(props: SmartRecommendationProps) {
  return (
    <FamilyView
      name="Smart Recommendation"
      slug="smart-recommendation"
      family="panel"
      summary="Suggestion card with a confidence signal, alternatives to switch to and accept with undo"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default SmartRecommendation;
