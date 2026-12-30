import React from 'react';
import { FamilyView } from './family-view';

export type FormFieldProps = {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  counter?: React.ReactNode;
  disabled?: boolean;
  htmlFor?: string;
  children?: React.ReactNode;
  div?: unknown;
  className?: string;
};

export function FormField(props: FormFieldProps) {
  return (
    <FamilyView
      name="Form Field"
      slug="form-field"
      family="tree"
      summary="The frame around any control \u2013 label with a required mark or Optional, a hint, an error in its place and a count, all wired up with ids and aria"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default FormField;
