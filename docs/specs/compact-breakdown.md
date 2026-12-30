# Compact Breakdown

A total split into its parts in one small card – numbers roll, the bar glides and the ranked rows trade places when the period changes

- Slug: `compact-breakdown`
- Section: Data display
- Public reference: https://www.affectui.com/components/compact-breakdown
- License of the reference: Pro public docs; source not used

## When to use

- One number and what it is made of – revenue by channel, usage by feature, tokens by model, tickets by category
- Dashboards where the card sits next to others and a full chart would be too much
- Whenever people switch between periods and should see what moved

## When not to use

- Trends over time – a line chart shows those; this card compares the parts of one total
- More than about seven parts – group the small ones into "Other" first
- Several measures and slicing options – use Breakdown Chart

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `BreakdownItem[]` | – | { id?, label, value, color? } – the parts of the shown period; the list ranks them by value. Give an id when labels can change |
| `title` | `string` | `"Breakdown"` | Heading of the card |
| `periods` | `{ id: string; label: string }[]` | – | Options of the period switch – no switch when left out |
| `period` | `string` | – | Controlled period id |
| `defaultPeriod` | `string` | `first period` | Starting period when uncontrolled |
| `onPeriodChange` | `(id: string) => void` | – | Called with the new period – pass the matching items and delta back in |
| `delta` | `number` | – | Change against the previous period in percent (12.4 or -3) – a small green or red pill next to the total |
| `format` | `(value: number) => string` | `whole numbers with separators` | Formats every value – the total, the rows and the hovered part |
| `totalLabel` | `string` | `"Total"` | Line under the big number while nothing is hovered |
| `footer` | `ReactNode \ | null` | `"Largest: <part>"` |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves to the period switch, then through the rows – a focused row is highlighted like a hovered one
- ← / →: In the period switch: previous or next period (wraps around)
- Home / End: In the period switch: first or last period

## Accessibility

- A group named by its title; the period switch is a radiogroup with one tab stop
- The rolling numbers are aria-hidden – screen readers get the final total and the change in one sentence, and every row with its value and share
- Rows can be focused, so the highlight and the part's value are reachable without a mouse
- The bar is decorative: everything it shows is in the list

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
