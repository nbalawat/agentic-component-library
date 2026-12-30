import { useState } from 'react';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';

export function ApprovalCard({
  title,
  description,
  risk = 'medium',
  details,
  preview,
  children,
  status,
  defaultStatus = 'pending',
  onApprove,
  onDeny,
  className,
}: {
  title: string;
  description?: string;
  risk?: 'low' | 'medium' | 'high';
  details?: { label: string; value: string }[];
  preview?: string;
  children?: string;
  status?: 'pending' | 'approved' | 'denied';
  defaultStatus?: 'pending' | 'approved' | 'denied';
  onApprove?: (details: { always: boolean }) => void;
  onDeny?: (details: { reason: 'user' | 'timeout' }) => void;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultStatus);
  const current = status ?? internal;
  const [always, setAlways] = useState(false);
  return (
    <section aria-label={title} className={cn('rounded-xl border p-4', className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-medium">{title}</h3>
        <Badge tone={risk === 'high' ? 'danger' : risk === 'medium' ? 'warning' : 'success'}>{risk} risk</Badge>
      </div>
      {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
      {preview || children ? <p className="mt-2 text-sm">{preview ?? children}</p> : null}
      {details?.length ? (
        <dl className="mt-2 grid gap-1 text-sm">
          {details.map((item) => (
            <div key={item.label} className="flex justify-between gap-2"><dt>{item.label}</dt><dd>{item.value}</dd></div>
          ))}
        </dl>
      ) : null}
      {current === 'pending' ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={always} onChange={(event) => setAlways(event.target.checked)} />
            Always allow this action
          </label>
          <Button
            size="sm"
            onClick={() => {
              if (status === undefined) setInternal('approved');
              onApprove?.({ always });
            }}
          >
            Approve
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              if (status === undefined) setInternal('denied');
              onDeny?.({ reason: 'user' });
            }}
          >
            Deny
          </Button>
        </div>
      ) : (
        <p className="mt-3 text-sm" aria-live="polite">{current === 'approved' ? 'Approved' : 'Denied'}</p>
      )}
    </section>
  );
}
