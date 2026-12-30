import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DropdownMenuProps = {
  trigger?: ((...args: any[]) => void);
  items?: unknown[];
  itemicon?: unknown;
  itemlogo?: React.ReactNode;
  itemchecked?: boolean;
  itemtype?: string;
  itemdanger?: boolean;
  itemshortcut?: string;
  itemdivider?: boolean;
  itemdisabled?: boolean;
  itemkeepOpen?: boolean;
  itemsubmenu?: unknown[];
  align?: string;
  side?: string;
  title?: string;
  header?: React.ReactNode;
  open?: ((...args: any[]) => void);
  width?: unknown;
  menuClassName?: string;
  empty?: React.ReactNode;
  className?: string;
  arialabel?: string;
  children?: React.ReactNode;
};

export function DropdownMenu(props: DropdownMenuProps) {
  return (
    <FamilyView
      name="Dropdown Menu"
      slug="dropdown-menu"
      family="overlay"
      summary="Actions and choices behind any trigger \u2013 icons, shortcuts, checks, red items and submenus, a gliding highlight, type-ahead and the full menu keyboard"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default DropdownMenu;
