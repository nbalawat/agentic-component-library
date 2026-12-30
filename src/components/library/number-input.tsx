import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type NumberInputProps = {
  value?: unknown;
  defaultValue?: unknown;
  onValueChange?: unknown;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  unit?: React.ReactNode;
  prefix?: React.ReactNode;
  locale?: string;
  formatOptions?: unknown;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  optional?: boolean;
  size?: string;
  name?: string;
  inputClassName?: string;
  input?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function NumberInput(props: NumberInputProps) {
  return (
    <FamilyView
      name="Number Input"
      slug="number-input"
      family="field"
      summary="A field for one number \u2013 \u2212 and + that repeat while held, arrow keys and Page Up / Down, min, max and step, a unit like tokens or %, formatted for the locale"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default NumberInput;
