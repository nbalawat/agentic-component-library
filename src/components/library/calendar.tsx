import React from 'react';
import { cn } from '../../lib/cn';
import { FamilyView } from './family-view';

export type CalendarProps = {
  events?: unknown[];
  tone?: string;
  people?: unknown[];
  link?: unknown;
  date?: ((...args: any[]) => void);
  view?: string;
  days?: unknown;
  startHour?: number;
  today?: string;
  onEventClick?: ((...args: any[]) => void);
  bar?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function Calendar(props: CalendarProps) {
  return (
    <FamilyView
      name="Calendar"
      slug="calendar"
      family="data"
      summary="Your meetings by day, week, month or year like a desktop calendar \u2013 soft tinted cards with the people and a join link, a line for now and a side panel for the day"
      props={props as Record<string, unknown>}
      className={props.className}
    >
      {props.children}
    </FamilyView>
  );
}

export default Calendar;
