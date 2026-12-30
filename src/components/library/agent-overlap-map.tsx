import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type AgentOverlapMapProps = {
  people?: unknown[];
  conflicts?: unknown[];
  severity?: string;
  sides?: unknown[];
  harnesses?: unknown;
  selectedConflictId?: unknown;
  selectedPersonId?: unknown;
  highlightedConflictId?: unknown;
  onSelectConflict?: unknown;
  height?: number;
  title?: string;
  className?: string;
  children?: React.ReactNode;
};

export function AgentOverlapMap(props: AgentOverlapMapProps) {
  return (
    <FamilyView
      name="Agent Overlap Map"
      slug="agent-overlap-map"
      family="panel"
      summary="Where the work of people's AI agents collides \u2013 every agent a chip, every open conflict a badge with a curve to each agent involved, ranked by how urgent it is"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default AgentOverlapMap;
