import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type IntegrationPickerProps = {
  integrations?: unknown[];
  appName?: string;
  appIcon?: React.ReactNode;
  defaultSelected?: string;
  onToggle?: ((...args: any[]) => void);
  onExplore?: ((...args: any[]) => void);
  onBack?: ((...args: any[]) => void);
  onClose?: ((...args: any[]) => void);
  labels?: unknown;
  action?: string;
  className?: string;
  children?: React.ReactNode;
};

export function IntegrationPicker(props: IntegrationPickerProps) {
  return (
    <FamilyView
      name="Integration Picker"
      slug="integration-picker"
      family="panel"
      summary="Integrations page of a command menu \u2013 search, a list of services and the picked one with its connection on two tiles"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default IntegrationPicker;
