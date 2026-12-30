import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type RepoMapProps = {
  files?: unknown[];
  edits?: unknown[];
  agents?: unknown[];
  action?: string;
  title?: string;
  depth?: number;
  className?: string;
  children?: React.ReactNode;
};

export function RepoMap(props: RepoMapProps) {
  return (
    <FamilyView
      name="Repo Map"
      slug="repo-map"
      family="list"
      summary="A codebase as a treemap with coding agents working on it \u2013 every file a tile as large as its lines, each agent hopping from file to file and coloring what it edits"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default RepoMap;
