import React, { useMemo, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../../ui/button';
import { formatCost } from '../../lib/format';

export type BillingLine = { id: string; name: string; repeats: 'Once' | 'Monthly' | 'Yearly'; price: number };

export type BillingScheduleProps = {
  title?: string;
  phase?: string;
  currency?: string;
  catalog?: BillingLine[];
  defaultLines?: BillingLine[];
  defaultStart?: string;
  onChange?: (lines: BillingLine[]) => void;
  className?: string;
  children?: React.ReactNode;
};

export function BillingSchedule({
  title = 'Billing schedule',
  phase,
  defaultLines,
  defaultStart = '1 Jan 2026',
  onChange,
  className,
}: BillingScheduleProps) {
  const yearly = phase === 'yearly';
  const [start, setStart] = useState(defaultStart);
  const [lines, setLines] = useState<BillingLine[]>(defaultLines ?? [
    { id: 'setup', name: 'Set-up fee', repeats: 'Once', price: yearly ? 480 : 48 },
    { id: 'seats', name: 'Team seats', repeats: yearly ? 'Yearly' : 'Monthly', price: yearly ? 480 : 48 },
  ]);
  const [discount, setDiscount] = useState(0);
  const total = useMemo(() => Math.max(0, lines.reduce((sum, line) => sum + line.price, 0) - discount), [discount, lines]);

  const update = (next: BillingLine[]) => {
    setLines(next);
    onChange?.(next);
  };

  return (
    <section className={cn('max-w-[560px] rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)}>
      <h2 className="text-sm font-semibold">{title}</h2>
      <label className="mt-3 grid gap-1 text-sm">
        Start date
        <input className="h-9 rounded-md border px-2" value={start} onChange={(event) => setStart(event.target.value)} />
      </label>
      <table className="mt-3 w-full text-left text-sm">
        <thead>
          <tr className="text-xs text-slate-500"><th className="py-1">Name</th><th>Repeats</th><th>Price</th></tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.id} className="border-t">
              <td className="py-2">{line.name}</td>
              <td>{line.repeats}</td>
              <td>{formatCost(line.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => update([...lines, { id: `line-${lines.length}`, name: 'Support', repeats: 'Monthly', price: 20 }])}>Add product</Button>
        <Button size="sm" variant="secondary" onClick={() => setDiscount(10)}>Add discount</Button>
      </div>
      <dl className="mt-3 grid gap-1 text-sm">
        <div className="flex justify-between"><dt>First invoice</dt><dd>{formatCost(total)}</dd></div>
        <div className="flex justify-between"><dt>Phase total</dt><dd>{formatCost(total)}</dd></div>
        <div className="flex justify-between"><dt>Next bill</dt><dd>{yearly ? '$480.00' : '$48.00'}</dd></div>
      </dl>
    </section>
  );
}

export default BillingSchedule;
