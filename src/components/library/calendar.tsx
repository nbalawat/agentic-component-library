import React, { useMemo, useState } from 'react';
import { asItems, itemId, itemTitle } from './product';
import { cn } from '../../lib/cn';

export type CalendarEvent = {
  id: string;
  title: string;
  day?: string;
  start?: string;
  end?: string;
  people?: string[];
  link?: string;
};

export type CalendarProps = {
  events?: unknown[];
  view?: 'Day' | 'Week' | 'Month' | 'Year';
  today?: string;
  onEventClick?: (event: CalendarEvent) => void;
  className?: string;
  children?: React.ReactNode;
};

const WEEK = ['Mon 02', 'Tue 03', 'Wed 04', 'Thu 05', 'Fri 06', 'Sat 07', 'Sun 08'];
const HOURS = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];

export function Calendar({ events, view: viewProp, today = 'Feb 2 – 8, 2026', onEventClick, className }: CalendarProps) {
  const rows = asItems(events).map((event, index) => ({
    id: itemId(event, index),
    title: itemTitle(event),
    day: String(event.day ?? 'Wed 04'),
    start: String(event.start ?? '10:00 AM'),
    end: String(event.end ?? '11:00 AM'),
    people: Array.isArray(event.people) ? event.people.map(String) : ['Alex Morgan'],
    link: typeof event.link === 'string' ? event.link : 'Join',
  }));
  const [view, setView] = useState<'Day' | 'Week' | 'Month' | 'Year'>(viewProp ?? 'Week');
  const [picked, setPicked] = useState<CalendarEvent | null>(rows[0] ?? null);
  const days = view === 'Day' ? ['Wed 04'] : WEEK;

  const forDay = useMemo(() => (day: string) => rows.filter((event) => event.day === day || (!event.day && day.startsWith('Wed'))), [rows]);

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{today}</h2>
        <div className="flex flex-wrap gap-1">
          {(['Day', 'Week', 'Month', 'Year'] as const).map((item) => (
            <button key={item} type="button" aria-pressed={view === item} className={cn('rounded-md border px-2 py-1 text-xs', view === item && 'bg-blue-50 text-blue-700')} onClick={() => setView(item)}>
              {item}
            </button>
          ))}
          <button type="button" className="rounded-md border px-2 py-1 text-xs">Today</button>
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-[1fr_16rem]">
        {view === 'Year' ? (
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => (
              <button key={month} type="button" className="rounded-xl border p-2 text-left text-sm" onClick={() => setView('Month')}>
                {month}
                <span className="mt-1 block text-xs text-slate-500">{month === 'Feb' ? `${rows.length} meetings` : 'No meetings'}</span>
              </button>
            ))}
          </div>
        ) : view === 'Month' ? (
          <div className="grid grid-cols-7 gap-1 text-sm">
            {Array.from({ length: 28 }, (_, index) => (
              <div key={index} className="min-h-16 rounded-lg border p-1">
                <p className="text-xs text-slate-500">{index + 1}</p>
                {index === 3 ? rows.map((event) => (
                  <button key={event.id} type="button" className="mt-1 block w-full truncate rounded bg-blue-50 px-1 text-left text-xs" onClick={() => { setPicked(event); onEventClick?.(event); }}>{event.title}</button>
                )) : null}
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-auto">
            <div className={cn('grid gap-1', view === 'Day' ? 'grid-cols-[4rem_1fr]' : 'grid-cols-[4rem_repeat(7,minmax(5rem,1fr))]')}>
              <span />
              {days.map((day) => <span key={day} className="text-xs font-medium text-slate-500">{day}</span>)}
              {HOURS.map((hour) => (
                <React.Fragment key={hour}>
                  <span className="text-[10px] text-slate-400">{hour}</span>
                  {days.map((day) => (
                    <div key={`${day}-${hour}`} className="relative min-h-10 border-t">
                      {forDay(day).filter((event) => event.start === hour).map((event) => (
                        <button
                          key={event.id}
                          type="button"
                          className="absolute inset-x-0 top-0 rounded-md bg-blue-50 px-1 py-1 text-left text-xs text-blue-900"
                          onClick={() => { setPicked(event); onEventClick?.(event); }}
                        >
                          {event.title}
                          <span className="block text-[10px]">{event.start} – {event.end}</span>
                        </button>
                      ))}
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
        <aside className="rounded-xl border p-3 text-sm" aria-label="Day details">
          {picked ? (
            <>
              <h3 className="font-medium">{picked.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{picked.start} – {picked.end}</p>
              <p className="mt-2 text-xs">{picked.people?.join(', ')}</p>
              {picked.link ? <a className="mt-2 inline-block text-accent" href="#join">{picked.link}</a> : null}
            </>
          ) : (
            <p className="text-slate-500">Pick a meeting</p>
          )}
        </aside>
      </div>
    </section>
  );
}

export default Calendar;
