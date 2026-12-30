import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type ProjectCardProps = {
  title?: string;
  tasks?: unknown[];
  onTasksChange?: ((...args: any[]) => void);
  status?: string;
  statuses?: unknown[];
  onStatusChange?: ((...args: any[]) => void);
  due?: string;
  members?: unknown[];
  action?: ((...args: any[]) => void);
  hint?: React.ReactNode;
  trigger?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: ((...args: any[]) => void);
  className?: string;
  children?: React.ReactNode;
};

export function ProjectCard(props: ProjectCardProps) {
  return (
    <FamilyView
      name="Project Card"
      slug="project-card"
      family="list"
      summary="A two-line project summary that quietly unfolds on hover \u2013 a progress ring with one segment per subtask, a people filter and a status picker, all linked by hover"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default ProjectCard;
