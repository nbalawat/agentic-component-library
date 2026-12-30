import { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';

export type CalendarPerson = { name: string; avatar?: string };
export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  tone?: 'blue' | 'orange' | 'teal' | 'red' | 'violet' | 'gray';
  people?: CalendarPerson[] | string[];
  link?: { label?: string; href: string } | string;
  day?: string;
};

export type CalendarProps = {
  events?: CalendarEvent[] | unknown[];
  date?: string;
  onDateChange?: (date: string) => void;
  view?: 'day' | 'week' | 'month' | 'year' | 'Day' | 'Week' | 'Month' | 'Year';
  onViewChange?: (view: 'day' | 'week' | 'month' | 'year') => void;
  days?: 5 | 7;
  startHour?: number;
  endHour?: number;
  today?: string;
  onEventClick?: (event: CalendarEvent) => void;
  bar?: boolean;
  className?: string;
};

const SAMPLE: CalendarEvent[] = [
  { id: 'standup', title: 'Standup', start: '2026-02-04T09:00', end: '2026-02-04T09:15', people: [{ name: 'Alex Morgan' }, { name: 'Priya Shah' }] },
  { id: 'sprint', title: 'Sprint planning', start: '2026-02-04T10:00', end: '2026-02-04T11:30', people: [{ name: 'Alex Morgan' }, { name: 'Jonas Weber' }, { name: 'Mara Klein' }], link: { label: 'Join on Google Meet', href: '#meet' } },
  { id: 'lunch', title: 'Lunch with Mara', start: '2026-02-05T13:00', end: '2026-02-05T14:00', tone: 'orange', people: [{ name: 'Mara Klein' }] },
  { id: 'interview', title: 'Interview – Senior engineer', start: '2026-02-06T15:00', end: '2026-02-06T16:00', tone: 'violet', people: [{ name: 'Priya Shah' }], link: { label: 'Join on Zoom', href: '#zoom' } },
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TONE: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-900',
  orange: 'bg-orange-50 text-orange-900',
  teal: 'bg-teal-50 text-teal-900',
  red: 'bg-rose-50 text-rose-900',
  violet: 'bg-violet-50 text-violet-900',
  gray: 'bg-slate-100 text-slate-800',
};

function normalizeView(view?: CalendarProps['view']): 'day' | 'week' | 'month' | 'year' {
  const value = (view ?? 'week').toLowerCase();
  if (value === 'day' || value === 'month' || value === 'year') return value;
  return 'week';
}

function asEvents(events?: CalendarProps['events']): CalendarEvent[] {
  if (!events?.length) return SAMPLE;
  return events.map((item, index) => {
    const row = item as CalendarEvent & { day?: string; start?: string; end?: string };
    if (row.start?.includes('T')) return row;
    const day = row.day ?? 'Wed 04';
    const dayNum = day.replace(/\D/g, '') || '04';
    return {
      ...row,
      id: row.id ?? `ev${index}`,
      title: row.title ?? 'Meeting',
      start: `2026-02-${dayNum.padStart(2, '0')}T10:00`,
      end: `2026-02-${dayNum.padStart(2, '0')}T11:00`,
    };
  });
}

function peopleOf(event: CalendarEvent) {
  return (event.people ?? []).map((person) => (typeof person === 'string' ? person : person.name));
}

function linkOf(event: CalendarEvent) {
  if (!event.link) return null;
  if (typeof event.link === 'string') return { label: event.link, href: '#join' };
  return event.link;
}

function hourLabel(hour: number) {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const shown = hour % 12 || 12;
  return `${String(shown).padStart(2, '0')}:00 ${suffix}`;
}

function shiftDate(date: string, view: 'day' | 'week' | 'month' | 'year', step: number) {
  const next = new Date(`${date}T00:00:00`);
  if (view === 'day') next.setDate(next.getDate() + step);
  if (view === 'week') next.setDate(next.getDate() + step * 7);
  if (view === 'month') next.setMonth(next.getMonth() + step);
  if (view === 'year') next.setFullYear(next.getFullYear() + step);
  return next.toISOString().slice(0, 10);
}

export function Calendar({
  events,
  date,
  onDateChange,
  view,
  onViewChange,
  days = 7,
  startHour = 8,
  endHour = 18,
  today = '2026-02-04',
  onEventClick,
  bar = true,
  className,
}: CalendarProps) {
  const reduced = usePrefersReducedMotion();
  const rows = asEvents(events);
  const [internalDate, setInternalDate] = useState(date ?? today);
  const [internalView, setInternalView] = useState(normalizeView(view));
  const currentDate = date ?? internalDate;
  const currentView = view ? normalizeView(view) : internalView;
  const [picked, setPicked] = useState<CalendarEvent | null>(rows[0] ?? null);
  const hours = Array.from({ length: Math.max(1, endHour - startHour) }, (_, index) => startHour + index);
  const weekStart = useMemo(() => {
    const start = new Date(`${currentDate}T00:00:00`);
    const weekday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - weekday);
    return start;
  }, [currentDate]);
  const weekDays = Array.from({ length: days }, (_, index) => {
    const next = new Date(weekStart);
    next.setDate(weekStart.getDate() + index);
    return next;
  });
  const onToday = currentDate === today;
  const range = currentView === 'week'
    ? `Feb ${weekDays[0].getDate()} – ${weekDays[weekDays.length - 1].getDate()}, 2026`
    : currentDate;

  const setDate = (next: string) => {
    if (date === undefined) setInternalDate(next);
    onDateChange?.(next);
  };
  const setView = (next: 'day' | 'week' | 'month' | 'year') => {
    if (view === undefined) setInternalView(next);
    onViewChange?.(next);
  };

  const eventsOn = (iso: string) => rows.filter((event) => event.start.startsWith(iso));

  return (
    <section className={cn('w-full rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      {bar ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">{range}</h2>
          <div className="flex flex-wrap items-center gap-1">
            <div role="radiogroup" aria-label="Calendar view" className="flex gap-1">
              {(['day', 'week', 'month', 'year'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={currentView === item}
                  className={cn('rounded-md border px-2 py-1 text-xs capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent', currentView === item && 'bg-blue-50 text-blue-700')}
                  onClick={() => setView(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <button type="button" className="rounded-md border px-2 py-1 text-xs" aria-label="Previous" onClick={() => setDate(shiftDate(currentDate, currentView, -1))}>‹</button>
            <button type="button" className="rounded-md border px-2 py-1 text-xs" disabled={onToday} onClick={() => setDate(today)}>Today</button>
            <button type="button" className="rounded-md border px-2 py-1 text-xs" aria-label="Next" onClick={() => setDate(shiftDate(currentDate, currentView, 1))}>›</button>
          </div>
        </div>
      ) : null}
      <div className="grid gap-3 lg:grid-cols-[1fr_16rem]">
        {currentView === 'year' ? (
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => {
              const count = index === 1 ? rows.length : 0;
              return (
                <button key={month} type="button" className="rounded-xl border p-2 text-left text-sm" aria-label={`${month} 2026, ${count} meetings`} onClick={() => setView('month')}>
                  {month}
                  <span className="mt-1 block text-xs text-slate-500">{count} meetings</span>
                </button>
              );
            })}
          </div>
        ) : currentView === 'month' ? (
          <div className="grid grid-cols-7 gap-1 text-sm">
            {Array.from({ length: 28 }, (_, index) => {
              const iso = `2026-02-${String(index + 1).padStart(2, '0')}`;
              const count = eventsOn(iso).length;
              return (
                <button key={iso} type="button" className="min-h-16 rounded-lg border p-1 text-left" aria-label={`February ${index + 1}, 2026, ${count} meetings`} onClick={() => { setDate(iso); setView('day'); }}>
                  <p className="text-xs text-slate-500">{index + 1}</p>
                  {count ? <span className="mt-1 inline-block h-2 w-2 rounded-full bg-blue-500 md:hidden" aria-hidden /> : null}
                  <span className="hidden md:block">
                    {eventsOn(iso).map((event) => (
                      <span key={event.id} className="mt-1 block truncate rounded bg-blue-50 px-1 text-xs">{event.title}</span>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="overflow-auto">
            <div className={cn('grid gap-1', currentView === 'day' ? 'grid-cols-[4.5rem_1fr]' : days === 5 ? 'grid-cols-[4.5rem_repeat(5,minmax(5rem,1fr))]' : 'grid-cols-[4.5rem_repeat(7,minmax(5rem,1fr))]')}>
              <span />
              {(currentView === 'day' ? [new Date(`${currentDate}T00:00:00`)] : weekDays).map((day) => (
                <span key={day.toISOString()} className="text-xs font-medium text-slate-500">
                  {String(day.getDate()).padStart(2, '0')} {WEEKDAYS[(day.getDay() + 6) % 7]}
                </span>
              ))}
              {hours.map((hour) => (
                <div key={hour} className="contents">
                  <span className="text-[10px] text-slate-400">{hourLabel(hour)}</span>
                  {(currentView === 'day' ? [new Date(`${currentDate}T00:00:00`)] : weekDays).map((day) => {
                    const iso = day.toISOString().slice(0, 10);
                    const slot = eventsOn(iso).filter((event) => Number(event.start.slice(11, 13)) === hour);
                    return (
                      <div key={`${iso}-${hour}`} className="relative min-h-10 border-t">
                        {iso === today && hour === 10 ? <span className="absolute inset-x-0 top-1/2 h-px bg-pink-500" aria-hidden /> : null}
                        {slot.map((event, index) => {
                          const join = linkOf(event);
                          return (
                            <div
                              key={event.id}
                              className={cn('absolute inset-x-0 top-0 rounded-md px-1 py-1 text-left text-xs', TONE[event.tone ?? 'blue'], !reduced && 'transition-opacity')}
                              style={{ marginLeft: slot.length >= 3 ? index * 8 : 0 }}
                            >
                              <button type="button" className="block w-full text-left font-medium" onClick={() => { setPicked(event); onEventClick?.(event); }}>
                                {event.title}
                              </button>
                              <span className="block text-[10px]">{event.start.slice(11, 16)} – {event.end.slice(11, 16)}</span>
                              <span className="mt-1 flex -space-x-1">
                                {peopleOf(event).map((name) => (
                                  <span key={name} className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-[8px]">{name.slice(0, 1)}</span>
                                ))}
                              </span>
                              {join ? <a className="mt-1 inline-block underline" href={join.href}>{join.label ?? 'Join'}</a> : null}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
        <aside className="rounded-xl border p-3 text-sm" aria-label="Day details">
          {picked ? (
            <>
              <h3 className="font-medium">{picked.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{picked.start.slice(11, 16)} – {picked.end.slice(11, 16)}</p>
              <p className="mt-2 text-xs">{peopleOf(picked).join(', ') || 'No guests'}</p>
              {linkOf(picked) ? <a className="mt-2 inline-block text-accent" href={linkOf(picked)!.href}>{linkOf(picked)!.label ?? 'Join'}</a> : null}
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
