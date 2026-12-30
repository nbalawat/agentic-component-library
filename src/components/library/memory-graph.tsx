import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type MemoryGraphProps = {
  agent?: unknown;
  memories?: unknown[];
  Memorytext?: unknown;
  Memoryartifact?: unknown;
  Memoryvia?: string;
  Memoryreplaces?: unknown;
  Memoryrelated?: unknown[];
  Memorylearned?: unknown;
  tools?: unknown[];
  MemoryToollogo?: unknown;
  MemoryToolused?: unknown;
  using?: unknown[];
  onToggle?: ((...args: any[]) => void);
  onForget?: ((...args: any[]) => void);
  catalog?: ((...args: any[]) => void);
  onSelect?: unknown;
  title?: string;
  now?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function MemoryGraph(props: MemoryGraphProps) {
  return (
    <FamilyView
      name="Memory Graph"
      slug="memory-graph"
      family="panel"
      summary="An agent in the middle with what it remembers and the tools it can reach in a ring around it \u2013 every memory a card with its source, a light running to each tool it uses"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default MemoryGraph;
