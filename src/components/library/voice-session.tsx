import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type VoiceSessionProps = {
  agent?: unknown;
  title?: string;
  subtitle?: string;
  personName?: string;
  personAvatar?: string;
  status?: string;
  turns?: unknown[];
  levels?: unknown;
  initialLevels?: unknown[];
  startedAt?: number;
  budgetMs?: number;
  paused?: boolean;
  onPauseChange?: ((...args: any[]) => void);
  onBargeIn?: ((...args: any[]) => void);
  settings?: unknown[];
  showTranscript?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function VoiceSession(props: VoiceSessionProps) {
  return (
    <FamilyView
      name="Voice Session"
      slug="voice-session"
      family="panel"
      summary="A live voice call with an agent \u2013 both voices as audio waves with the pause between them measured, the words as they are spoken, voice-to-voice latency split up against a budget"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default VoiceSession;
