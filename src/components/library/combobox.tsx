import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ComboboxProps = {
  options?: unknown[];
  multiple?: boolean;
  value?: unknown[];
  defaultValue?: unknown[];
  onChange?: ((...args: any[]) => void);
  placeholder?: string;
  creatable?: boolean;
  onCreate?: ((...args: any[]) => void);
  createLabel?: ((...args: any[]) => void);
  maxVisibleTags?: number;
  label?: string;
  defaultOpen?: boolean;
  emptyText?: string;
  className?: string;
  children?: React.ReactNode;
};

export function Combobox(props: ComboboxProps) {
  return (
    <FamilyView
      name="Combobox"
      slug="combobox"
      family="field"
      summary="Pick one or many from a searchable, grouped list \u2013 chips with avatars, highlighted matches, create-on-the-fly and full keyboard support"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Combobox;
