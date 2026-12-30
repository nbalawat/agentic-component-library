import React, { useState } from 'react';
import { Button } from '../../ui/button';
import { asItems, itemId, itemTitle } from './product';
import { cn } from '../../lib/cn';

export type SetupGuideProps = {
  groups?: unknown[];
  title?: string;
  onEdit?: () => void;
  onClose?: () => void;
  onChange?: (done: string[]) => void;
  className?: string;
  children?: React.ReactNode;
};

export function SetupGuide({ groups, title = 'Setup guide', onEdit, onClose, onChange, className }: SetupGuideProps) {
  const rows = asItems(groups);
  const sections = (rows.length ? rows : [{ id: 'setup', title: 'Set up your workspace', tasks: [{ id: 'name', title: 'Choose a workspace name' }] }]).map((group, index) => ({
    id: itemId(group, index),
    title: itemTitle(group),
    tasks: asItems(group.tasks).length ? asItems(group.tasks).map((task, taskIndex) => ({ id: itemId(task, taskIndex), title: itemTitle(task) })) : [{ id: `${itemId(group, index)}-task`, title: itemTitle(group) }],
  }));
  const all = sections.flatMap((section) => section.tasks);
  const [done, setDone] = useState<string[]>([]);
  const [open, setOpen] = useState(sections[0]?.id ?? '');
  const complete = done.length;

  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((item) => item !== id) : [...done, id];
    setDone(next);
    onChange?.(next);
    const unfinished = sections.find((section) => section.tasks.some((task) => !next.includes(task.id)));
    if (unfinished) setOpen(unfinished.id);
  };

  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <div className="flex gap-2">
          {onEdit ? <Button size="sm" variant="ghost" onClick={onEdit}>Edit</Button> : null}
          {onClose ? <Button size="sm" variant="ghost" onClick={onClose}>Close</Button> : null}
        </div>
      </div>
      <p className="mt-1 text-xs text-slate-500">{complete}/{all.length}</p>
      <div className="mt-2 h-1.5 rounded-full bg-slate-100">
        <div className="h-1.5 rounded-full bg-accent" style={{ width: `${all.length ? (complete / all.length) * 100 : 0}%` }} />
      </div>
      <ol className="mt-3 space-y-2">
        {sections.map((section) => {
          const finished = section.tasks.every((task) => done.includes(task.id));
          const expanded = open === section.id;
          return (
            <li key={section.id} className="rounded-xl border">
              <button type="button" className={cn('flex w-full items-center justify-between px-3 py-2 text-left text-sm', finished && 'text-slate-400 line-through')} aria-expanded={expanded} onClick={() => setOpen(expanded ? '' : section.id)}>
                {section.title}
              </button>
              {expanded ? (
                <ul className="space-y-1 px-3 pb-2">
                  {section.tasks.map((task) => (
                    <li key={task.id} className="flex items-center justify-between text-sm">
                      <span className={done.includes(task.id) ? 'text-slate-400 line-through' : ''}>{task.title}</span>
                      <Button size="sm" variant={done.includes(task.id) ? 'secondary' : 'primary'} onClick={() => toggle(task.id)}>
                        {done.includes(task.id) ? 'Undo' : 'Mark done'}
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default SetupGuide;
