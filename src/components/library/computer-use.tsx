import React from 'react';
import { FamilyView } from './family-view';

export type ComputerUseProps = {
  agent?: unknown;
  model?: unknown;
  url?: string;
  steps?: unknown[];
  current?: number;
  status?: string;
  cursor?: unknown;
  control?: string;
  onTakeOver?: ((...args: any[]) => void);
  onHandBack?: ((...args: any[]) => void);
  children?: React.ReactNode;
  title?: string;
  className?: string;
};

export function ComputerUse(props: ComputerUseProps) {
  return (
    <FamilyView
      name="Computer Use"
      slug="computer-use"
      family="tree"
      summary="An agent working in a browser while you watch \u2013 its cursor glides from field to field, the step it is on shimmers below, and Take over hands you the screen"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ComputerUse;
