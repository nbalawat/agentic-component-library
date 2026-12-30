import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type JudgeBracketProps = {
  contenders?: unknown[];
  Contender?: unknown;
  verdicts?: unknown;
  judging?: string;
  judge?: string;
  task?: string;
  onPick?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function JudgeBracket(props: JudgeBracketProps) {
  return (
    <FamilyView
      name="Judge Bracket"
      slug="judge-bracket"
      family="panel"
      summary="How an LLM judge picks the best of several attempts, as a tournament \u2013 two answers at a time, the preferred one moves on, and every match opens both side by side with why"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default JudgeBracket;
