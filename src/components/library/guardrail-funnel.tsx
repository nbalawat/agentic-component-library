import React from 'react';
import { Badge, statusTone } from '../../ui/badge';
import { statusLabel } from '../../lib/format';
import { asItems, itemId, itemStatus, itemTitle } from './product';
import { ProductCard } from './product-card';

export type GuardrailFunnelProps = {
  stages?: unknown[];
  title?: string;
  agent?: string;
  ranges?: unknown[];
  range?: string;
  onRangeChange?: ((...args: any[]) => void);
  live?: boolean;
  defaultStage?: string;
  onStageChange?: ((...args: any[]) => void);
  onAction?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function GuardrailFunnel({ stages, title = 'Guardrails', className }: GuardrailFunnelProps) {
  const rows = asItems(stages);
  return (
    <ProductCard title={title} className={className}>
      <ol className="space-y-2">
        {rows.map((stage, index) => {
          const status = itemStatus(stage);
          return (
            <li key={itemId(stage, index)} className="rounded-xl border px-3 py-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{itemTitle(stage)}</span>
                {status ? <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge> : null}
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-amber-400" style={{ width: `${Math.max(20, 100 - index * 18)}%` }} />
              </div>
            </li>
          );
        })}
      </ol>
    </ProductCard>
  );
}

export default GuardrailFunnel;
