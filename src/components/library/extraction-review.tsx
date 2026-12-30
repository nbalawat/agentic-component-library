import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ExtractionReviewProps = {
  docs?: unknown[];
  docsfieldsfrom?: unknown;
  model?: unknown;
  cases?: unknown[];
  reasons?: unknown[];
  onSaveCase?: ((...args: any[]) => void);
  initialDoc?: string;
  initialField?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ExtractionReview(props: ExtractionReviewProps) {
  return (
    <FamilyView
      name="Extraction Review"
      slug="extraction-review"
      family="panel"
      summary="Checking what an agent pulled out of documents \u2013 every field shows where it came from, and a wrong lookup becomes a failure case the agent learns from"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ExtractionReview;
