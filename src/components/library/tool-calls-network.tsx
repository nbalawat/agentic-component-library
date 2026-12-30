import React from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type ToolCallsNetworkProps = {
  calls?: unknown[];
  kind?: string;
  start?: number;
  phases?: unknown;
  request?: unknown;
  retries?: unknown[];
  agents?: unknown[];
  now?: number;
  startedAt?: number;
  live?: boolean;
  openId?: unknown;
  rows?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ToolCallsNetwork({ calls, title = 'Calls', className }: ToolCallsNetworkProps) {
  const rows = asItems(calls);
  const fallback = [{ id: 'c1', title: 'search_web', status: 'done' }, { id: 'c2', title: 'write_doc', status: 'running' }];
  return (
    <ProductCard title={title} className={className}>
      <ol className="space-y-2">
        {(rows.length ? rows : fallback).map((call, index) => {
          const status = itemStatus(call) ?? 'done';
          return (
            <li key={itemId(call, index)} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm">
              <span className="font-mono text-xs">{itemTitle(call)}</span>
              <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
            </li>
          );
        })}
      </ol>
    </ProductCard>
  );
}

export default ToolCallsNetwork;
