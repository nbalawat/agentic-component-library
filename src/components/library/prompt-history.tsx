import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type PromptHistoryProps = {
  turns?: unknown[];
  parent?: string;
  status?: string;
  files?: unknown[];
  head?: string;
  onEdit?: ((...args: any[]) => void);
  onOpen?: ((...args: any[]) => void);
  draft?: unknown;
  agent?: unknown;
  chat?: string;
  fileIcon?: ((...args: any[]) => void);
  formatCost?: ((...args: any[]) => void);
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function PromptHistory(props: PromptHistoryProps) {
  return (
    <FamilyView
      name="Prompt History"
      slug="prompt-history"
      family="panel"
      summary="A chat's prompts on a rail like git \u2013 edit any of them and a new version branches out right there, while the one you left fades back but stays"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default PromptHistory;
