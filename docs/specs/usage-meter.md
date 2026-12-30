# Usage Meter

Plan usage and AI credits – a stacked credits meter by category, daily sparkline, limits and a button that speaks up near the limit

- Slug: `usage-meter`
- Section: Data display
- Public reference: https://www.affectui.com/components/usage-meter
- License of the reference: Pro public docs; source not used

## When to use

- The usage or billing page of a SaaS or AI product – credits, tokens, minutes or messages per billing cycle
- Showing what the usage went into (chat, search, images, API) next to plan limits like seats and storage
- Nudging people to top up or upgrade right where they see they're running out

## When not to use

- Long-term trends over many months – a line chart like the KPI Chart reads better
- More than about five categories – the bar gets too thin; group the small ones into "Other"

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `total` | `number` | – | Credits included in the plan – the bar's full width |
| `used` | `{ label: string; value: number; color?: string }[]` | – | What the credits went into in the shown period. Without colors the parts get shades of the accent, then grays; each label keeps its shade |
| `limits` | `{ label; used; total?: number \ | null; unit?; decimals? }[]` |  |
| `periods` | `{ id: string; label: string }[]` | – | Options of the period switch; no switch when left out |
| `period` | `string` | – | Controlled period id – pass the matching used, limits and daily with it |
| `defaultPeriod` | `string` | – | Starting period when uncontrolled; defaults to the first option |
| `onPeriodChange` | `(id: string) => void` | – | Called when a period is picked |
| `resetAt` | `Date \ | string \ | number` |
| `daily` | `{ label: string; value: number \ | null }[]` |  |
| `onUpgrade` | `(state: "ok" \ | "warn" \ | "limit") => void` |
| `title` | `string` | `"Usage"` | Card title, e.g. the workspace or product name |
| `plan` | `string` | – | Plan name in front of the reset date |
| `unit` | `string` | `"credits"` | Unit of the main meter |
| `warnAt` | `number` | `0.8` | Share (0–1) from which the meter and the limits warn |
| `upgradeLabel` | `string` | `"Upgrade"` | Button text while there is room left (a quiet button) |
| `topUpLabel` | `string` | `"Add credits"` | Button text near and at the limit (a solid button) |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Reaches the period switch, the bar, the sparkline and the button
- ← / →: Switch: picks the previous or next period. Bar: steps through the categories. Sparkline: steps through the days
- Esc: Hides the category or day readout

## Accessibility

- A section labelled by its title; the bar and every limit are meters with their value as text ("7,420 of 10,000 credits")
- The period switch is a radio group with a roving tab stop
- The category tooltip is a polite live region, so stepping through the bar reads each part
- Running low and reaching the limit are announced in a polite live region; amber is never the only signal – the text says it too

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
