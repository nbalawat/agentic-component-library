import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type IntegrationSettingsProps = {
  name?: string;
  logo?: React.ReactNode;
  count?: number;
  meta?: string;
  defaultValues?: unknown;
  siteHint?: string;
  timeZones?: unknown[];
  onGenerateKey?: ((...args: any[]) => void);
  onSave?: ((...args: any[]) => void);
  onToggle?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function IntegrationSettings(props: IntegrationSettingsProps) {
  return (
    <FamilyView
      name="Integration Settings"
      slug="integration-settings"
      family="field"
      summary="Settings card for a connected service \u2013 on/off switch, API key, validated site address, time zone and a save bar"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default IntegrationSettings;
