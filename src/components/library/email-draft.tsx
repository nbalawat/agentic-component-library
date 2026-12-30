import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type EmailDraftProps = {
  reference?: string;
  account?: string;
  amount?: string;
  status?: string;
  agent?: string;
  contacts?: unknown[];
  attachment?: unknown;
  tones?: unknown[];
  link?: unknown;
  onSend?: ((...args: any[]) => void);
  onDiscard?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function EmailDraft(props: EmailDraftProps) {
  return (
    <FamilyView
      name="Email Draft"
      slug="email-draft"
      family="panel"
      summary="Agent-written email for review \u2013 switch recipient and tone, edit inline, remove the attachment, send or discard with undo"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default EmailDraft;
