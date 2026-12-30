import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type BreadcrumbProps = {
  items?: unknown[];
  itemslabel?: string;
  itemshref?: string;
  itemsonClick?: ((...args: any[]) => void);
  itemsicon?: unknown;
  separator?: string;
  maxItems?: number;
  arialabel?: string;
  nav?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function Breadcrumb(props: BreadcrumbProps) {
  return (
    <FamilyView
      name="Breadcrumb"
      slug="breadcrumb"
      family="list"
      summary="Where a page sits and the way back up \u2013 links with quiet separators, the current page last, a long middle folded into a \u2026 menu, long names shortened with the full one on hover"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Breadcrumb;
