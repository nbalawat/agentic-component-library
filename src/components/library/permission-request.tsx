import React, { useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../../ui/button';

export type PermissionRequestProps = {
  agent?: unknown;
  action?: string;
  target?: string;
  toolIcon?: React.ReactNode;
  risk?: string;
  reason?: string;
  preview?: unknown[];
  previewTitle?: string;
  previewLimit?: number;
  scopes?: unknown;
  scope?: unknown;
  duration?: number;
  decision?: unknown;
  onDecisionChange?: unknown;
  now?: number;
  className?: string;
  children?: React.ReactNode;
};

export function PermissionRequest({ action = 'Send mail', reason, className }: PermissionRequestProps) {
  const [decision, setDecision] = useState<'pending' | 'allowed' | 'denied'>('pending');
  return (
    <section className={cn('rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900', className)} aria-label={action}>
      <h2 className="text-sm font-semibold">{action}</h2>
      {reason ? <p className="mt-1 text-sm text-slate-500">{reason}</p> : null}
      {decision === 'pending' ? (
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => setDecision('allowed')}>Allow once</Button>
          <Button size="sm" variant="secondary" onClick={() => setDecision('denied')}>Deny</Button>
        </div>
      ) : (
        <p className="mt-3 text-sm" aria-live="polite">{decision === 'allowed' ? 'Allowed once' : 'Denied'}</p>
      )}
    </section>
  );
}

export default PermissionRequest;
