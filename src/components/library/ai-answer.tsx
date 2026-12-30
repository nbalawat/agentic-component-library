import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AIAnswerProps = {
  question?: string;
  sources?: unknown[];
  answer?: string;
  streaming?: boolean;
  animate?: boolean;
  speed?: number;
  followUps?: unknown[];
  onFollowUp?: ((...args: any[]) => void);
  onRegenerate?: ((...args: any[]) => void);
  onStop?: ((...args: any[]) => void);
  onFeedback?: unknown;
  feedbackReasons?: unknown[];
  onCopy?: ((...args: any[]) => void);
  framed?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function AIAnswer(props: AIAnswerProps) {
  return (
    <FamilyView
      name="AI Answer"
      slug="ai-answer"
      family="chat"
      summary="Streamed answer with source cards, citation chips that preview their source, copy, regenerate, feedback and follow-ups"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AIAnswer;
