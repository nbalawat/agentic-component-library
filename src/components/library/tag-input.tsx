import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type TagInputProps = {
  value?: unknown[];
  defaultValue?: unknown[];
  onChange?: ((...args: any[]) => void);
  validate?: ((...args: any[]) => void);
  normalize?: ((...args: any[]) => void);
  splitOnSpace?: boolean;
  max?: number;
  avatar?: boolean;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function TagInput(props: TagInputProps) {
  return (
    <FamilyView
      name="Tag Input"
      slug="tag-input"
      family="field"
      summary="Several values in one field as chips \u2013 paste a whole list, a check per value, duplicates flash, Backspace and arrow keys to edit"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default TagInput;
