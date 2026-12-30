import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { usePrefersReducedMotion } from '../../lib/motion';
import { asRecords, num, text } from './chart-data';

export type ToolActivityProps = {
  tools?: unknown[];
  days?: unknown[];
  unit?: string;
  title?: string;
  icon?: React.ReactNode;
  actionLabel?: ((...args: any[]) => void);
  onAction?: () => void;
  className?: string;
  children?: React.ReactNode;
};

const COLORS = ['#2563eb', '#db2777', '#7c3aed', '#0891b2', '#c2410c'];

export function ToolActivity({ tools, days, title = 'Tool Activity', unit = 'calls', onAction, className, children }: ToolActivityProps) {
  const list = asRecords(tools).map((tool, index) => ({
    id: text(tool.id, text(tool.name, String(index))),
    name: text(tool.name, `Tool ${index + 1}`),
    calls: num(tool.calls, num(tool.value, 0)),
    color: text(tool.color, COLORS[index % COLORS.length]),
  }));
  const dayRows = asRecords(days).map((day, index) => {
    const counts = day.counts && typeof day.counts === 'object' ? (day.counts as Record<string, unknown>) : null;
    const perTool = list.map((tool) => (counts ? num(counts[tool.id], num(counts[tool.name])) : Math.round(num(day.calls, num(day.value)) / Math.max(1, list.length))));
    return { label: text(day.label, `Day ${index + 1}`), counts: perTool, total: perTool.reduce((sum, value) => sum + value, 0) };
  });
  const total = list.reduce((sum, tool) => sum + tool.calls, 0) || dayRows.reduce((sum, day) => sum + day.total, 0);
  const today = dayRows[dayRows.length - 1]?.total ?? 0;
  const max = Math.max(1, ...dayRows.flatMap((day) => day.counts));
  const [cursor, setCursor] = useState<{ day: number; tool: number } | null>(null);
  const reduced = usePrefersReducedMotion();
  const current = cursor && dayRows[cursor.day] ? `${list[cursor.tool]?.name ?? 'Tool'}, ${dayRows[cursor.day].label}, ${dayRows[cursor.day].counts[cursor.tool] ?? 0} ${unit}` : `${dayRows.length} days, ${list.length} tools`;
  return (
    <section aria-label={title} data-motion={reduced ? 'still' : 'wave'} className={cn('@container rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold dark:text-slate-100">{title}</h3>
        <div className="flex items-center gap-2">
          <p className="text-sm tabular-nums dark:text-slate-200">Today · {today.toLocaleString()} {unit}</p>
          {onAction ? <button type="button" className="text-xs" onClick={onAction}>Open</button> : null}
        </div>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-300">{total.toLocaleString()} {unit} · {dayRows.length} days · {list.length} tools</p>
      {dayRows.length ? (
        <div
          tabIndex={0}
          role="group"
          aria-label={current}
          className="mt-3 space-y-1 outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          onKeyDown={(event) => {
            const day = cursor?.day ?? dayRows.length - 1;
            const tool = cursor?.tool ?? 0;
            if (event.key === 'ArrowRight') { event.preventDefault(); setCursor({ day: Math.min(dayRows.length - 1, day + 1), tool }); }
            if (event.key === 'ArrowLeft') { event.preventDefault(); setCursor({ day: Math.max(0, day - 1), tool }); }
            if (event.key === 'ArrowDown') { event.preventDefault(); setCursor({ day, tool: Math.min(list.length - 1, tool + 1) }); }
            if (event.key === 'ArrowUp') { event.preventDefault(); setCursor({ day, tool: Math.max(0, tool - 1) }); }
            if (event.key === 'Home') { event.preventDefault(); setCursor({ day: 0, tool: 0 }); }
            if (event.key === 'End') { event.preventDefault(); setCursor({ day: dayRows.length - 1, tool: Math.max(0, list.length - 1) }); }
            if (event.key === 'Escape') setCursor(null);
          }}
        >
          {list.map((tool, toolIndex) => (
            <div key={tool.id} className="flex items-center gap-1">
              <span className="w-20 truncate text-xs text-slate-500 dark:text-slate-300">{tool.name}</span>
              <div className="flex flex-1 gap-1">
                {dayRows.map((day, dayIndex) => {
                  const calls = day.counts[toolIndex] ?? 0;
                  const hot = cursor?.day === dayIndex && cursor.tool === toolIndex;
                  return (
                    <span
                      key={`${tool.id}-${day.label}`}
                      title={`${tool.name} ${day.label} ${calls}`}
                      className={cn('h-3 flex-1 rounded-sm @max-[400px]:h-2', dayIndex === 0 && 'opacity-40', cursor && !hot && 'opacity-30', !reduced && 'tick-wave')}
                      style={{ background: tool.color, opacity: cursor && !hot ? 0.3 : dayIndex === 0 ? 0.4 : 0.25 + (calls / max) * 0.75, animationDelay: reduced ? undefined : `${(dayIndex + toolIndex) * 30}ms` }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}
      <ul className="mt-3 space-y-2">
        {list.map((tool) => (
          <li key={tool.id} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: tool.color }} />{tool.name}</span>
            <span className="text-slate-500 dark:text-slate-300">{tool.calls.toLocaleString()} {unit}</span>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}

export default ToolActivity;
