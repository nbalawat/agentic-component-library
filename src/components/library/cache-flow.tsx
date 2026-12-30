import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CacheFlowProps = {
  sources?: unknown[];
  id?: unknown;
  rate?: number;
  hitRate?: number;
  models?: unknown[];
  share?: number;
  errorRate?: number;
  title?: string;
  agent?: string;
  previousHitRate?: number;
  ranges?: unknown[];
  range?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function CacheFlow(props: CacheFlowProps) {
  return (
    <FamilyView
      name="Cache Flow"
      slug="cache-flow"
      family="panel"
      summary="Where an assistant's requests go \u2013 from each source through a semantic cache, straight to an answer or on to a model \u2013 with the hit rate and what every path carries"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CacheFlow;
