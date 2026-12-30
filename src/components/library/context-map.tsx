import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ContextMapProps = {
  blocks?: unknown[];
  kind?: string;
  limit?: number;
  model?: unknown;
  agents?: ((...args: any[]) => void);
  compaction?: unknown;
  view?: string;
  status?: string;
  onSelect?: unknown;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ContextMap(props: ContextMapProps) {
  return (
    <FamilyView
      name="Context Map"
      slug="context-map"
      family="list"
      summary="What fills an agent's context window, as a living treemap \u2013 system prompt, tools, memory, files and chat as tiles that glide as it grows, and compaction squeezing old turns"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ContextMap;
