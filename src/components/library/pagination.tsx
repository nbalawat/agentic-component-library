import React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../../ui/button';

export type PaginationProps = {
  page?: number;
  onPageChange?: (page: number) => void;
  total?: number;
  pageSize?: number;
  pageCount?: number;
  pageSizes?: number[];
  onPageSizeChange?: (size: number) => void;
  siblings?: number;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
};

function pagesFor(page: number, pageCount: number, siblings: number) {
  const items: (number | 'gap')[] = [];
  for (let index = 1; index <= pageCount; index += 1) {
    if (index === 1 || index === pageCount || Math.abs(index - page) <= siblings) items.push(index);
    else if (items[items.length - 1] !== 'gap') items.push('gap');
  }
  return items;
}

export function Pagination({
  page = 1,
  pageCount,
  total,
  pageSize = 25,
  onPageChange,
  pageSizes,
  onPageSizeChange,
  siblings = 1,
  compact = false,
  disabled = false,
  className,
}: PaginationProps) {
  const count = pageCount ?? Math.max(1, Math.ceil((total ?? pageSize) / pageSize));
  const start = total ? (page - 1) * pageSize + 1 : page;
  const end = total ? Math.min(total, page * pageSize) : page;
  return (
    <nav aria-label="Pages" className={cn('mt-3 flex flex-wrap items-center gap-2', className)}>
      <p className="text-sm tabular-nums" aria-live="polite">
        {total ? `${start}–${end} of ${total.toLocaleString()}` : `Page ${page} of ${count}`}
      </p>
      <Button variant="secondary" size="sm" aria-label="Previous page" disabled={disabled || page <= 1} onClick={() => onPageChange?.(page - 1)}>Previous</Button>
      {compact ? null : pagesFor(page, count, siblings).map((item, index) => (
        item === 'gap' ? <span key={`gap-${index}`} className="px-1 text-slate-400">…</span> : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
            className={cn('h-8 min-w-8 rounded-md border px-2 text-sm tabular-nums', item === page && 'bg-blue-50 text-blue-700')}
            disabled={disabled}
            onClick={() => onPageChange?.(item)}
          >
            {item}
          </button>
        )
      ))}
      <Button variant="secondary" size="sm" aria-label="Next page" disabled={disabled || page >= count} onClick={() => onPageChange?.(page + 1)}>Next</Button>
      {pageSizes?.length ? (
        <label className="ml-auto flex items-center gap-2 text-sm">
          Rows per page
          <select className="h-8 rounded-md border px-2" value={pageSize} onChange={(event) => onPageSizeChange?.(Number(event.target.value))}>
            {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      ) : null}
    </nav>
  );
}

export default Pagination;
