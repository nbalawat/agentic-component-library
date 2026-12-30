import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ToasterProps = {
  position?: string;
  inline?: boolean;
  id?: string;
  duration?: number;
  visibleToasts?: number;
  expand?: boolean;
  offset?: number;
  gap?: number;
  hotkey?: unknown;
  hairline?: boolean;
  closeButton?: boolean;
  label?: string;
  className?: string;
  toasttitle?: ((...args: any[]) => void);
  toastpromisepromise?: unknown;
  toastdismissid?: ((...args: any[]) => void);
  ToastOptions?: unknown;
  children?: React.ReactNode;
};

export function Toaster(props: ToasterProps) {
  return (
    <FamilyView
      name="Toaster"
      slug="toaster"
      family="overlay"
      summary="Calm toasts from anywhere \u2013 a stack that fans out on hover, promise toasts that morph from spinner to check, swipe to dismiss"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Toaster;
