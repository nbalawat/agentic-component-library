# Experiment Card

An A/B test in two lines that quietly unfolds on hover – variants linked to a tiny chart, a metric switch with rolling numbers, and a winner you pick with a click

- Slug: `experiment-card`
- Section: Data display
- Public reference: https://www.affectui.com/components/experiment-card
- License of the reference: Pro public docs; source not used

## When to use

- A/B tests, prompt or model comparisons, pricing experiments – anything with a few variants measured the same way
- Lists of running experiments where the result should be one hover away
- When people should not only read the result but act on it: pick the winner and ship it

## When not to use

- More than about five variants – the head chart and the rows get crowded; use a table
- Results over time – a line chart shows when a variant pulled ahead; this card shows where things stand
- A single number without variants – use KPI Chart or Compact Breakdown

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | Name of the experiment |
| `variants` | `ExperimentVariant[]` | – | { id, key, name, values, control?, visitors?, confidence?, color? } – values and confidence hold one number per metric id; key is the short letter in the badge |
| `metrics` | `ExperimentMetric[]` | – | { id, label, format?, lowerIsBetter? } – the switch above the rows; no switch with a single metric |
| `metric` | `string` | – | Controlled metric id |
| `defaultMetric` | `string` | `first metric` | Starting metric when uncontrolled |
| `onMetricChange` | `(id: string) => void` | – | Called with the new metric |
| `winner` | `string \ | null` |  |
| `defaultWinner` | `string \ | null` | `null` |
| `onWinnerChange` | `(id: string \ | null) => void` |  |
| `status` | `{ label: string; tone?: ExperimentTone }` | – | The tag under the title – tone is red, amber, green, blue, violet or gray |
| `note` | `string` | – | Short text next to the status, e.g. "Day 9 of 14" |
| `action` | `{ label: string \ | (variant) => string; onClick: (variant) => void }` |  |
| `hint` | `ReactNode` | `"Pick a winner"` | The line on the tray while nothing is hovered or picked |
| `trigger` | `"hover" \ | "click"` | `"hover"` |
| `open` | `boolean` | – | Controlled open state |
| `defaultOpen` | `boolean` | `false` | Starts open when uncontrolled |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the card opens or closes |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Enter / Space: On the card: opens or closes it
- ← / →: In the metric switch: previous or next metric (wraps around)
- Tab: Through the metric switch, the variants and the action
- Space: On a variant: picks it as the winner, or takes the pick back
- Esc: Closes the card and returns focus to it

## Accessibility

- The head is one button with aria-expanded; its name carries the status and who is ahead
- The metric switch and the variants are radio groups; every variant's name includes its value and its change against the baseline
- The small chart in the head is decorative – everything it shows is in the rows
- While the card is closed, everything inside is inert; the line on the tray is announced politely

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
