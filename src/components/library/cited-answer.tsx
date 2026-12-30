import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CitedAnswerProps = {
  segments?: unknown[];
  sources?: unknown[];
  pagesRead?: number;
  defaultOpen?: string;
  onOpenSource?: ((...args: any[]) => void);
  onPreviewChange?: unknown;
  action?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function CitedAnswer(props: CitedAnswerProps) {
  return (
    <FamilyView
      name="Cited Answer"
      slug="cited-answer"
      family="chat"
      summary="An AI answer wired to its sources \u2013 point at a citation to light up its sentence and source, click to unfold the quoted passage with the matching words marked"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CitedAnswer;
