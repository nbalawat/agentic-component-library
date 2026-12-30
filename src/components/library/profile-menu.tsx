import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ProfileMenuProps = {
  name?: string;
  email?: string;
  avatar?: React.ReactNode;
  items?: unknown[];
  setup?: unknown;
  className?: string;
  children?: React.ReactNode;
};

export function ProfileMenu(props: ProfileMenuProps) {
  return (
    <FamilyView
      name="Profile Menu"
      slug="profile-menu"
      family="list"
      summary="Account card with the signed-in user, menu actions and profile setup progress"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ProfileMenu;
