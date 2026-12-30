import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ResponseStreamProps = {
  text?: string;
  status?: string;
  error?: string;
  steer?: unknown[];
  bends?: unknown[];
  agent?: unknown;
  meta?: unknown;
  onStop?: ((...args: any[]) => void);
  onContinue?: ((...args: any[]) => void);
  onRetry?: ((...args: any[]) => void);
  onDismiss?: ((...args: any[]) => void);
  onRemoveSteer?: ((...args: any[]) => void);
  onCopy?: ((...args: any[]) => void);
  onRegenerate?: ((...args: any[]) => void);
  escToStop?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function ResponseStream(props: ResponseStreamProps) {
  return (
    <FamilyView
      name="Response Stream"
      slug="response-stream"
      family="panel"
      summary="One agent answer through every state \u2013 words streaming in, stopped and continued from the exact word, failed and retried from there, done \u2013 with steer and queued messages"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ResponseStream;
