import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type MailComposeProps = {
  lines?: unknown[];
  subject?: string;
  from?: unknown[];
  contacts?: unknown[];
  writing?: boolean;
  speed?: number;
  onWritten?: ((...args: any[]) => void);
  agent?: unknown;
  activity?: string;
  model?: unknown[];
  onModelChange?: ((...args: any[]) => void);
  onDraft?: ((...args: any[]) => void);
  onChange?: ((...args: any[]) => void);
  onRecipientsChange?: ((...args: any[]) => void);
  onAttach?: ((...args: any[]) => void);
  onSend?: ((...args: any[]) => void);
  onDiscard?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function MailCompose(props: MailComposeProps) {
  return (
    <FamilyView
      name="Mail Compose"
      slug="mail-compose"
      family="panel"
      summary="An email an agent writes for you while you watch \u2013 {variables} as softly tinted pills, links with their logo and recipients picked from your contacts, ready to edit and send"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default MailCompose;
