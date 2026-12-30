import React from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type AgentFindingsProps = {
  agents?: unknown[];
  findings?: unknown[];
  title?: string;
  rows?: number;
  now?: number;
  onOpen?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function AgentFindings({ findings, title = 'Findings', className, onOpen }: AgentFindingsProps) {
  const rows = asItems(findings);
  return (
    <ProductCard title={title} className={className}>
      <ul className="space-y-2 text-sm">
        {rows.map((finding, index) => {
          const status = itemStatus(finding);
          return (
            <li key={itemId(finding, index)}>
              <button type="button" className="flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left" onClick={() => onOpen?.(finding)}>
                <span>{itemTitle(finding)}</span>
                {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </ProductCard>
  );
}

export default AgentFindings;
