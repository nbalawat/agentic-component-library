import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type NotificationStackProps = {
  notices?: unknown[];
  onDismiss?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function NotificationStack(props: NotificationStackProps) {
  return (
    <FamilyView
      name="Notification Stack"
      slug="notification-stack"
      family="panel"
      summary="Notice cards stacked behind each other \u2013 dismiss the front one to reveal the next"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default NotificationStack;
