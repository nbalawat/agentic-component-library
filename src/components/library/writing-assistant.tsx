import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type WritingAssistantProps = {
  name?: string;
  tagline?: string;
  greeting?: string;
  suggestions?: unknown[];
  placeholder?: string;
  respond?: ((...args: any[]) => void);
  speech?: string;
  dictation?: string;
  className?: string;
  children?: React.ReactNode;
};

export function WritingAssistant(props: WritingAssistantProps) {
  return (
    <FamilyView
      name="Writing Assistant"
      slug="writing-assistant"
      family="chat"
      summary="AI chat card with a soft gradient glow, suggestions, streaming replies and live voice dictation"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default WritingAssistant;
