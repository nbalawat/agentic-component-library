import { Fragment, useMemo, useRef, useState } from 'react';
import { Button } from '../components/library/button';
import { Card } from '../components/library/card';
import { cn } from '../lib/cn';
import { usePrefersReducedMotion } from '../lib/motion';

export type InvoiceLine = { id: string; name: string; qty: number; rate: number; tax: number; group?: string };

export type InvoiceCreditProps = {
  seller: { name: string; lines: string[] };
  buyer: { name: string; lines: string[] };
  invoiceNo: string;
  creditNo: string;
  invoiceDate?: string;
  dueDate?: string;
  period?: string;
  lines: InvoiceLine[];
  currency?: string;
  onIssue?: (credits: Record<string, number>, total: number) => void;
  className?: string;
};

function lineNet(line: InvoiceLine) {
  const rate = Number.isFinite(line.rate) ? line.rate : 0;
  return line.qty * rate;
}

function lineTotal(line: InvoiceLine) {
  return lineNet(line) * (1 + (Number.isFinite(line.tax) ? line.tax : 0));
}

function money(amount: number, currency: string) {
  if (currency.length === 3) return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
  const sign = amount < 0 ? '-' : '';
  return `${sign}${currency}${Math.abs(amount).toFixed(2)}`;
}

export function InvoiceCredit({
  seller,
  buyer,
  invoiceNo,
  creditNo,
  invoiceDate,
  dueDate,
  period,
  lines,
  currency = '$',
  onIssue,
  className,
}: InvoiceCreditProps) {
  const reduced = usePrefersReducedMotion();
  const [sheet, setSheet] = useState<'invoice' | 'credit'>('invoice');
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  const [issued, setIssued] = useState(false);
  const creditTab = useRef<HTMLButtonElement>(null);
  const invoiceTab = useRef<HTMLButtonElement>(null);
  const issueButton = useRef<HTMLButtonElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const subtotal = useMemo(() => lines.reduce((sum, line) => sum + lineNet(line), 0), [lines]);
  const tax = useMemo(() => lines.reduce((sum, line) => sum + lineNet(line) * (Number.isFinite(line.tax) ? line.tax : 0), 0), [lines]);
  const invoiceTotal = subtotal + tax;
  const credits = Object.fromEntries(lines.filter((line) => picked[line.id]).map((line) => [line.id, Math.min(lineTotal(line), amounts[line.id] ?? lineTotal(line))]));
  const creditTotal = Object.values(credits).reduce((sum, value) => sum + value, 0);
  const groupedLines = lines.reduce<{ group?: string; lines: InvoiceLine[] }[]>((rows, line) => {
    const last = rows[rows.length - 1];
    if (last && last.group === line.group) last.lines.push(line);
    else rows.push({ group: line.group, lines: [line] });
    return rows;
  }, []);

  return (
    <div className={cn('space-y-3 dark:text-slate-100', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Documents" className="inline-flex rounded-lg bg-slate-100 p-1">
          {(['invoice', 'credit'] as const).map((id) => (
            <button
              key={id}
              ref={id === 'credit' ? creditTab : invoiceTab}
              type="button"
              role="tab"
              aria-selected={sheet === id}
              tabIndex={sheet === id ? 0 : -1}
              className={cn('rounded-md px-3 py-1 text-sm', sheet === id && 'bg-white shadow-sm')}
              onClick={() => setSheet(id)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight' || event.key === 'End') setSheet('credit');
                if (event.key === 'ArrowLeft' || event.key === 'Home') setSheet('invoice');
              }}
            >
              {id === 'invoice' ? 'Invoice' : 'Credit note'}
            </button>
          ))}
        </div>
        <p className="text-2xl font-semibold tabular-nums">{money(sheet === 'invoice' ? invoiceTotal : creditTotal, currency)}</p>
      </div>
      <Card role="tabpanel" hidden={sheet !== 'invoice'} aria-hidden={sheet !== 'invoice'} className={cn('p-5 shadow-sm', !reduced && 'transition-transform duration-300', sheet === 'invoice' && !reduced && 'translate-x-0')}>
        <p className="text-xs uppercase tracking-wide text-slate-400">Invoice</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div><h3 className="text-xs uppercase text-slate-500">From</h3><p className="font-medium">{seller.name}</p>{seller.lines.map((line) => <p key={line} className="text-sm text-slate-500">{line}</p>)}</div>
          <div><h3 className="text-xs uppercase text-slate-500">To</h3><p className="font-medium">{buyer.name}</p>{buyer.lines.map((line) => <p key={line} className="text-sm text-slate-500">{line}</p>)}</div>
        </div>
        <dl className="mt-4 grid gap-1 text-sm sm:grid-cols-2">
          <div><dt className="text-xs uppercase text-slate-400">Invoice no</dt><dd>{invoiceNo}</dd></div>
          {invoiceDate ? <div><dt className="text-xs uppercase text-slate-400">Invoice date</dt><dd>{invoiceDate}</dd></div> : null}
          {dueDate ? <div><dt className="text-xs uppercase text-slate-400">Due date</dt><dd>{dueDate}</dd></div> : null}
          {period ? <div><dt className="text-xs uppercase text-slate-400">Billing period</dt><dd>{period}</dd></div> : null}
        </dl>
        <table className="mt-4 w-full text-sm">
          <thead><tr className="text-xs uppercase text-slate-400"><th className="text-left font-medium">Name</th><th className="font-medium">Qty</th><th className="font-medium max-[560px]:hidden">Rate</th><th className="font-medium max-[560px]:hidden">Tax</th><th className="text-right font-medium">Price</th></tr></thead>
          <tbody>
            {groupedLines.map((group) => (
              <Fragment key={group.group ?? group.lines[0]?.id}>
                {group.group ? <tr><td colSpan={5} className="pt-3 text-xs uppercase text-slate-400">{group.group}</td></tr> : null}
                {group.lines.map((line) => (
                  <tr key={line.id} className="border-t border-slate-100">
                    <td className="py-2">{line.name}</td>
                    <td className="text-center">{line.qty}</td>
                    <td className="text-center max-[560px]:hidden">{Number.isFinite(line.rate) ? money(line.rate, currency) : '—'}</td>
                    <td className="text-center max-[560px]:hidden">{Math.round((line.tax || 0) * 100)}%</td>
                    <td className="text-right">{money(lineNet(line), currency)}</td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
        <div className="mt-4 space-y-1 text-right text-sm">
          <p>Subtotal {money(subtotal, currency)}</p>
          <p>Tax {money(tax, currency)}</p>
          <p className="font-medium">Total {money(invoiceTotal, currency)}</p>
        </div>
        <Button className="mt-3" onClick={() => { setSheet('credit'); creditTab.current?.focus(); }}>Credit invoice</Button>
      </Card>
      <Card role="tabpanel" hidden={sheet !== 'credit'} aria-hidden={sheet !== 'credit'} className="p-5 shadow-sm">
        <p className="text-xs uppercase tracking-wide text-slate-400">Credit note</p>
        <p className="mt-2 text-sm">Credit note {creditNo} · related invoice {invoiceNo}</p>
        <ul className="mt-3 space-y-2">
          {lines.map((line) => {
            const max = lineTotal(line);
            return (
              <li key={line.id} className="flex flex-wrap items-center gap-2 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(picked[line.id])}
                    onChange={(event) => setPicked((current) => ({ ...current, [line.id]: event.target.checked }))}
                  />
                  {line.name}
                </label>
                <span className="text-slate-500">{money(max, currency)}</span>
                <label className="ml-auto flex items-center gap-1">
                  Amount
                  <input
                    aria-label={`Credit amount for ${line.name}`}
                    placeholder="0.00"
                    className="h-8 w-24 rounded-md border px-2"
                    type="number"
                    min={0}
                    max={max}
                    disabled={!picked[line.id]}
                    value={amounts[line.id] ?? max}
                    onChange={(event) => setAmounts((current) => ({ ...current, [line.id]: Math.min(max, Math.max(0, Number(event.target.value))) }))}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        setPicked((current) => ({ ...current, [line.id]: true }));
                      }
                      if (event.key === 'Escape') {
                        event.preventDefault();
                        setAmounts((current) => {
                          const next = { ...current };
                          delete next[line.id];
                          return next;
                        });
                      }
                    }}
                  />
                </label>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-right font-medium">Credit {money(creditTotal, currency)}{currency.length === 3 ? ` ${currency}` : ''}</p>
        {issued ? <p className="mt-2 text-sm text-emerald-700">Credit note issued</p> : null}
        <div className="mt-3 flex gap-2">
          <Button ref={editButton} variant="secondary" onClick={() => { setSheet('invoice'); invoiceTab.current?.focus(); }}>Edit invoice</Button>
          <Button ref={issueButton} disabled={!creditTotal} onClick={() => { if (!creditTotal) return; onIssue?.(credits, creditTotal); setIssued(true); editButton.current?.focus(); }}>Issue</Button>
        </div>
      </Card>
    </div>
  );
}
