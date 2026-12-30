import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type FilterMenuProps = {
  groups?: unknown[];
  value?: unknown;
  defaultValue?: unknown;
  onChange?: ((...args: any[]) => void);
  defaultOpen?: unknown[];
  title?: string;
  hints?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function FilterMenu(props: FilterMenuProps) {
  return (
    <FamilyView
      name="Filter Menu"
      slug="filter-menu"
      family="field"
      summary="Grouped filters with removable chips, collapsible checkbox groups, Clear all and full keyboard control"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default FilterMenu;
