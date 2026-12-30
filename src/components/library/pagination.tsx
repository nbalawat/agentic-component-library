import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type PaginationProps = {
  page?: number;
  onPageChange?: ((...args: any[]) => void);
  total?: number;
  pageSize?: number;
  pageCount?: number;
  pageSizes?: unknown[];
  onPageSizeChange?: ((...args: any[]) => void);
  siblings?: number;
  compact?: boolean;
  disabled?: boolean;
  arialabel?: string;
  nav?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function Pagination(props: PaginationProps) {
  return (
    <FamilyView
      name="Pagination"
      slug="pagination"
      family="panel"
      summary="Pages of a long list \u2013 the range you see, previous and next, page numbers with \u2026 between them and rows per page, tabular numbers that keep the row still from 1 page to 10,000"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Pagination;
