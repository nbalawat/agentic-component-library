import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CommitTrailProps = {
  commits?: unknown[];
  author?: unknown;
  time?: unknown;
  commitcommits?: unknown[];
  message?: string;
  refs?: unknown;
  kind?: string;
  kinds?: unknown;
  tag?: string;
  files?: unknown;
  pending?: boolean;
  branches?: ((...args: any[]) => void);
  open?: unknown;
  expanded?: unknown[];
  hasMore?: boolean;
  maxHeight?: number;
  locale?: string;
  labels?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function CommitTrail(props: CommitTrailProps) {
  return (
    <FamilyView
      name="Commit Trail"
      slug="commit-trail"
      family="panel"
      summary="One line per commit on a blue trail \u2013 message, a colored tag for the kind of change and how long ago, open for who wrote it, and merges that fold the commits they brought in"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default CommitTrail;
