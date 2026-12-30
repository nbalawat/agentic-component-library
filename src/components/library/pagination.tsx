import React, { useMemo } from 'react';
import { cn } from '../../lib/cn';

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
  'aria-label'?: string;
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
  pageSize = 20,
  onPageChange,
  pageSizes,
  onPageSizeChange,
  siblings = 1,
  compact = false,
  disabled = false,
  'aria-label': ariaLabel = 'Pagination',
  className,
}: PaginationProps) {
  const count = pageCount ?? Math.max(1, Math.ceil((total ?? pageSize) / pageSize));
  const current = Math.min(count, Math.max(1, page));
  const start = total === 0 ? 0 : total ? (current - 1) * pageSize + 1 : current;
  const end = total ? Math.min(total, current * pageSize) : current;
  const sizes = useMemo(() => {
    if (!pageSizes?.length) return [];
    return pageSizes.includes(pageSize) ? pageSizes : [...pageSizes, pageSize].sort((a, b) => a - b);
  }, [pageSize, pageSizes]);
  const go = (next: number) => {
    if (disabled) return;
    onPageChange?.(Math.min(count, Math.max(1, next)));
  };
  const range = total === 0 ? '0 of 0' : total ? `${start}–${end} of ${total.toLocaleString()}` : `Page ${current} of ${count}`;
  return (
    <nav aria-label={ariaLabel} className={cn('mt-3 flex flex-wrap items-center gap-2', className)}>
      {sizes.length ? (
        <label className="flex items-center gap-2 text-sm">
          Rows per page
          <select
            className="h-8 rounded-md border px-2"
            value={pageSize}
            disabled={disabled}
            onChange={(event) => {
              const size = Number(event.target.value);
              onPageSizeChange?.(size);
              const first = total ? (current - 1) * pageSize : 0;
              onPageChange?.(Math.floor(first / size) + 1);
            }}
          >
            {sizes.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      ) : null}
      <p className="text-sm tabular-nums" aria-live="polite">{range}</p>
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          <button
            type="button"
            aria-label="Previous page"
            aria-disabled={disabled || current <= 1}
            className="h-8 rounded-md border px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            onClick={() => { if (current > 1) go(current - 1); }}
          >
            Previous
          </button>
        </li>
        {compact ? null : pagesFor(current, count, siblings).map((item, index) => (
          item === 'gap' ? <li key={`gap-${index}`} aria-hidden className="px-1 text-slate-400">…</li> : (
            <li key={item}>
              <button
                type="button"
                aria-current={item === current ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={cn('h-8 min-w-8 rounded-md border px-2 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', item === current && 'bg-blue-50 text-blue-700')}
                onClick={() => go(item)}
              >
                {item}
              </button>
            </li>
          )
        ))}
        <li>
          <button
            type="button"
            aria-label="Next page"
            aria-disabled={disabled || current >= count}
            className="h-8 rounded-md border px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            onClick={() => { if (current < count) go(current + 1); }}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default Pagination;
