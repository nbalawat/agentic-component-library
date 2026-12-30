import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type PermissionRequestProps = {
  agent?: unknown;
  action?: string;
  target?: string;
  toolIcon?: React.ReactNode;
  risk?: string;
  reason?: string;
  preview?: unknown[];
  previewTitle?: string;
  previewLimit?: number;
  scopes?: unknown;
  scope?: unknown;
  duration?: number;
  decision?: unknown;
  onDecisionChange?: unknown;
  now?: number;
  className?: string;
  children?: React.ReactNode;
};

export function PermissionRequest(props: PermissionRequestProps) {
  return (
    <FamilyView
      name="Permission Request"
      slug="permission-request"
      family="panel"
      summary="An agent asks for one specific right \u2013 who, why and exactly what will happen \u2013 and you allow it once, for an hour or always; then it folds into one line with Revoke"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default PermissionRequest;
