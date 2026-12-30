import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TreeViewProps = {
  items?: unknown[];
  expanded?: unknown[];
  defaultExpanded?: unknown[];
  onExpandedChange?: ((...args: any[]) => void);
  selected?: unknown;
  defaultSelected?: unknown;
  onSelect?: ((...args: any[]) => void);
  guides?: boolean;
  emptyText?: string;
  arialabel?: string;
  className?: string;
  children?: React.ReactNode;
};

export function TreeView(props: TreeViewProps) {
  return (
    <FamilyView
      name="Tree View"
      slug="tree-view"
      family="data"
      summary="A nested list of folders and files or any hierarchy \u2013 branches that open with a chevron, indent guides, one selected row, and arrow keys and type-ahead as in a WAI-ARIA tree"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TreeView;
