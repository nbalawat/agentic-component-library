import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type DropzoneProps = {
  accept?: unknown[];
  maxSize?: number;
  onUpload?: ((...args: any[]) => void);
  onChange?: ((...args: any[]) => void);
  hint?: string;
  autoplay?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function Dropzone(props: DropzoneProps) {
  return (
    <FamilyView
      name="Dropzone"
      slug="dropzone"
      family="field"
      summary="Drag files in and watch them upload \u2013 fanning documents, colored type badges, progress with time left, errors with retry"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Dropzone;
