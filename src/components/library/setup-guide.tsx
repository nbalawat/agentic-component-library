import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type SetupGuideProps = {
  groups?: unknown[];
  title?: string;
  onEdit?: ((...args: any[]) => void);
  onClose?: ((...args: any[]) => void);
  onChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function SetupGuide(props: SetupGuideProps) {
  return (
    <FamilyView
      name="Setup Guide"
      slug="setup-guide"
      family="panel"
      summary="Onboarding panel with a progress bar and collapsible task groups that strike through when done"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default SetupGuide;
