import { useState } from 'react';
import { Badge } from '../components/library/badge';
import { Button } from '../components/library/button';
import { Card } from '../components/library/card';
import { EmptyState } from '../components/library/empty-state';
import { cn } from '../lib/cn';
import { useContainerWidth } from '../lib/container';
import { usePrefersReducedMotion } from '../lib/motion';

export type Plan = {
  id: string;
  name: string;
  monthly?: number;
  yearly?: number;
  badge?: string;
  features: { label: string; included: boolean }[];
  details?: string[];
  onSelect?: () => void;
};

export type PricingPlansProps = {
  plans: Plan[];
  title?: string;
  subtitle?: string;
  defaultBilling?: 'monthly' | 'yearly';
  currency?: string;
  className?: string;
};

function priceLabel(value: number | undefined, currency: string) {
  if (value === undefined || !Number.isFinite(value)) return 'Custom';
  if (currency.length === 3) return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value);
  return `${currency}${value}`;
}

function DigitRoll({ text, reduced }: { text: string; reduced: boolean }) {
  return (
    <span className="tabular-nums" data-roll={reduced ? 'still' : 'digits'}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split('').map((char, index) => (
          <span key={`${char}-${index}`} className={cn('inline-block', !reduced && /\d/.test(char) && 'card-rise')} style={!reduced ? { animationDelay: `${index * 30}ms` } : undefined}>{char}</span>
        ))}
      </span>
    </span>
  );
}

export function PricingPlans({ plans, title = 'Choose your plan', subtitle, defaultBilling = 'yearly', currency = '$', className }: PricingPlansProps) {
  const [billing, setBilling] = useState(defaultBilling);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [picked, setPicked] = useState<string | null>(null);
  const saving = Math.max(0, ...plans.map((plan) => (plan.monthly && plan.yearly && plan.monthly > plan.yearly ? Math.round((1 - plan.yearly / plan.monthly) * 100) : 0)));
  const reduced = usePrefersReducedMotion();
  const { ref, width } = useContainerWidth<HTMLElement>();
  const cols = width === 0 || width >= 860 ? 'grid-cols-3' : 'grid-cols-1';

  return (
    <section ref={ref} aria-label={title} className={cn('space-y-4 dark:text-slate-100', className)}>
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="radiogroup"
          aria-label="Billing period"
          className="relative inline-flex rounded-lg bg-slate-100 p-1"
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') {
              event.preventDefault();
              const order = ['monthly', 'yearly'] as const;
              const stepped = event.key === 'ArrowLeft' || event.key === 'Home' ? 'monthly' : 'yearly';
              setBilling(stepped);
              event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[order.indexOf(stepped)]?.focus();
            }
          }}
        >
          <span
            aria-hidden
            data-chip={reduced ? 'still' : 'slide'}
            className={cn('absolute inset-y-1 w-[calc(50%-4px)] rounded-md bg-white shadow-sm', !reduced && 'transition-transform duration-300')}
            style={{ transform: billing === 'yearly' ? 'translateX(100%)' : 'translateX(0)' }}
          />
          {(['monthly', 'yearly'] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={billing === id}
              tabIndex={billing === id ? 0 : -1}
              className={cn('relative z-10 rounded-md px-3 py-1 text-sm', !reduced && 'transition-colors')}
              onClick={() => setBilling(id)}
            >
              {id === 'monthly' ? 'Monthly' : 'Yearly'}
            </button>
          ))}
        </div>
        {billing === 'yearly' && saving ? <span className="text-sm text-emerald-700">−{saving}%</span> : null}
      </div>
      {!plans.length ? <EmptyState title="No plans" description="Plans will show here when they are available." /> : (
        <div className={cn('grid gap-3', cols)}>
          {plans.map((plan) => {
            const amount = billing === 'yearly' ? plan.yearly : plan.monthly;
            const detailsOpen = Boolean(open[plan.id]);
            const featured = Boolean(plan.badge);
            return (
              <Card key={plan.id} className={cn('p-4', featured && 'ring-1 ring-sky-400', picked === plan.id && 'ring-2 ring-slate-900')}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-medium">{plan.name}</h3>
                  {plan.badge ? <Badge>{plan.badge}</Badge> : null}
                </div>
                <p className="mt-2 text-2xl font-semibold tabular-nums"><DigitRoll text={priceLabel(amount, currency)} reduced={reduced} /><span className="text-sm font-normal text-slate-500">{amount !== undefined ? ' / mo' : ''}</span></p>
                <ul className="mt-3 space-y-1 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature.label} className={feature.included ? '' : 'text-slate-400'}>{feature.included ? feature.label : `${feature.label} (not included)`}</li>
                  ))}
                </ul>
                {plan.details?.length ? (
                  <>
                    <Button variant="ghost" size="sm" className="mt-2" aria-expanded={detailsOpen} aria-label={`${detailsOpen ? 'Hide' : 'Show'} details for ${plan.name}`} onClick={() => setOpen((current) => ({ ...current, [plan.id]: !detailsOpen }))}>
                      {detailsOpen ? 'Hide details' : 'Show details'}
                    </Button>
                    <ul hidden={!detailsOpen} {...(!detailsOpen ? { inert: '' } : {})} className={cn('mt-2 space-y-1 text-sm text-slate-500', !detailsOpen && 'hidden')}>
                      {plan.details.map((detail) => <li key={detail}>{detail}</li>)}
                    </ul>
                  </>
                ) : null}
                <Button className="mt-3 w-full" variant={featured ? 'primary' : 'secondary'} onClick={() => { setPicked(plan.id); plan.onSelect?.(); }}>
                  {picked === plan.id ? `${plan.name} selected` : `Choose ${plan.name}`}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
