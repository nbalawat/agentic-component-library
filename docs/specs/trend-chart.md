# Trend Chart

The chart on its own for any card or layout – line, area, bars or a sparkline from the same data, with a tooltip and this period against the last

- Slug: `trend-chart`
- Section: Data display
- Public reference: https://www.affectui.com/components/trend-chart
- License of the reference: Pro public docs; source not used

## When to use

- Any chart inside your own card, KPI tile, table row or dashboard layout – it brings no card of its own
- Values over time: a line, an area, bars per day, or a small sparkline next to a number
- This period against the last – mark a series as previous and it is drawn dashed or faint
- A row of charts that should read the same day together – share `index` between them

## When not to use

- More than about six series – the chart and the tooltip get hard to read
- Long time ranges with hundreds of points – use a chart library with zoom and sampling
- Parts of a whole – use Breakdown Chart or Model Usage

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | `string[]` | – | One label per point; first, middle and last are shown on the axis |
| `tooltipLabels` | `string[]` | – | Longer labels for the tooltip header, falls back to labels |
| `series` | `TrendSeries[]` | – | { label, values, color?, previous? } – values line up with labels, null leaves a gap; previous draws it dashed (line) or faint (bar) |
| `variant` | `"line" \ | "area" \ | "bar" \ |
| `format` | `(n: number) => string` | `compact, e.g. 1.2k` | Formats tooltip values – and the axis, unless axisFormat is set |
| `axisFormat` | `(n: number) => string` | – | Shorter numbers for the axis, e.g. "$1.6T" while the tooltip shows the full amount |
| `height` | `number` | `152 (sparkline 40)` | Height of the plot in px |
| `axis` | `boolean \ | "x"` | `true (sparkline false)` |
| `tooltip` | `boolean` | `true` | The popover or tag with the values – off when the card shows the value itself; the point stays marked |
| `zero` | `boolean` | `true` | Start the value axis at zero; false zooms in around the values for averages and rates (bars always start at zero) |
| `index` | `number \ | null` |  |
| `onIndexChange` | `(index: number \ | null) => void` |  |
| `defaultIndex` | `number` | – | Point that stays highlighted while nobody hovers |
| `label` | `string` | `"Chart"` | Name for screen readers |
| `emptyText` | `string` | `"No data yet"` | Quiet text in the plot when there are no values, or only zeros |
| `fill` | `{ opacity?; fade? }` | – | Area only: how strong the fill under each line starts (0–1, default 0.2) and how far down it has faded to nothing (0–1 of the area, default 1) – lower both when several areas overlap, e.g. { opacity: 0.12, fade: 0.55 } |
| `className` | `string` | – | Extra class on the chart |

## Keyboard

- Tab: Focus the chart
- ← / →: Move to the previous or next point
- Home / End: Jump to the first or last point
- Esc: Close the tooltip

## Accessibility

- The chart is one focusable stop, readable with the arrow keys
- The tooltip is a polite live region, so screen readers announce the values of the current point

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
