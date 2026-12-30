import React from 'react';
import { FamilyView } from './family-view';

export type ContextMenuProps = {
  children?: React.ReactNode;
  items?: unknown;
  item?: unknown;
  itemicon?: unknown;
  itemchecked?: unknown;
  itemdanger?: boolean;
  itemshortcut?: string;
  itemdivider?: boolean;
  itemsubmenu?: unknown[];
  title?: string;
  arialabel?: string;
  onOpenChange?: unknown;
  disabled?: boolean;
  width?: unknown;
  menuClassName?: string;
  className?: string;
};

export function ContextMenu(props: ContextMenuProps) {
  return (
    <FamilyView
      name="Context Menu"
      slug="context-menu"
      family="overlay"
      summary="The menu a right-click opens, right at the pointer \u2013 a long press on touch, Shift F10 from the keyboard, with icons, shortcuts, checks, red items and submenus"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ContextMenu;
