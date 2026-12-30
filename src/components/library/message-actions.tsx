import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type MessageActionsProps = {
  text?: string;
  actions?: unknown[];
  versions?: unknown;
  version?: number;
  defaultVersion?: number;
  onVersionChange?: ((...args: any[]) => void);
  onCopy?: ((...args: any[]) => void);
  onRegenerate?: ((...args: any[]) => void);
  regenerating?: boolean;
  onFeedback?: unknown;
  reasons?: unknown[];
  onSpeak?: ((...args: any[]) => void);
  speaking?: boolean;
  speakDuration?: number;
  quiet?: boolean;
  label?: string;
  className?: string;
  children?: React.ReactNode;
};

export function MessageActions(props: MessageActionsProps) {
  return (
    <FamilyView
      name="Message Actions"
      slug="message-actions"
      family="chat"
      summary="The quiet bar under an AI message \u2013 copy turns into a check, regenerate spins and unfolds a version switcher, thumbs pop and ask why, read aloud becomes a tiny equalizer"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default MessageActions;
