import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CommandMenuProps = {
  groups?: unknown[];
  placeholder?: string;
  onRun?: ((...args: any[]) => void);
  onClose?: ((...args: any[]) => void);
  autoFocus?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function CommandMenu(props: CommandMenuProps) {
  return (
    <FamilyView
      name="Command Menu"
      slug="command-menu"
      family="overlay"
      summary="Search and run anything from one field \u2013 tool actions with logos and \u23181\u2013\u23185, everyday commands with icons"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CommandMenu;
