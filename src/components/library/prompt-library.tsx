import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type PromptLibraryProps = {
  templates?: unknown[];
  value?: string;
  defaultValue?: string;
  onSelect?: ((...args: any[]) => void);
  onUse?: ((...args: any[]) => void);
  onCopy?: ((...args: any[]) => void);
  title?: string;
  useLabel?: string;
  className?: string;
  children?: React.ReactNode;
};

export function PromptLibrary(props: PromptLibraryProps) {
  return (
    <FamilyView
      name="Prompt Library"
      slug="prompt-library"
      family="field"
      summary="Saved prompt templates with variables \u2013 type straight into the sentence, watch the finished prompt assemble below, and use it once every variable is filled"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default PromptLibrary;
