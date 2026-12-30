import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type SourceMapProps = {
  docs?: unknown[];
  docsfields?: unknown[];
  docsfieldsfrom?: unknown;
  docsfieldsflag?: unknown;
  model?: unknown;
  autoPlay?: boolean;
  selected?: unknown;
  onSelect?: ((...args: any[]) => void);
  onFill?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function SourceMap(props: SourceMapProps) {
  return (
    <FamilyView
      name="Source Map"
      slug="source-map"
      family="panel"
      summary="What a model pulled out of a document, with a line from every typed field to the words it came from \u2013 and 'Not in input' where it would otherwise have to guess"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default SourceMap;
