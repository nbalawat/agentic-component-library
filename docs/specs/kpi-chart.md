# KPI Chart

Metric card with a multi-line chart and a tooltip that follows the pointer

- Slug: `kpi-chart`
- Section: Data display
- Public reference: https://www.affectui.com/components/kpi-chart
- License of the reference: Pro public docs; source not used

## When to use

- Dashboards that show one headline number and how its parts moved over a short period
- Comparing a handful of channels, pages or plans day by day

## When not to use

- More than about six lines – the chart and the tooltip get hard to read
- Long time ranges with hundreds of points – use a chart library with zoom and sampling

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | Label above the number |
| `value` | `string` | – | Headline value, already formatted |
| `delta` | `number` | – | Change against the previous period – green when positive, red when negative |
| `labels` | `string[]` | – | One label per point; first, middle and last are shown on the axis |
| `tooltipLabels` | `string[]` | – | Longer labels for the tooltip header, falls back to labels |
| `series` | `KpiSeries[]` | – | Lines with a label, a color and one value per label |
| `format` | `(n: number) => string` | `compact, e.g. 1.2k` | Formats axis, tooltip and delta values |
| `footer` | `string` | – | Line under the chart |
| `defaultIndex` | `number` | – | Point that stays highlighted while nobody hovers |
| `emptyText` | `string` | `"No data yet"` | Quiet text in the plot when there are no values, or only zeros (0% on a percent axis still draws) |
| `className` | `string` | – | Extra class on the card |

## Keyboard

- Tab: Focus the chart
- ← / →: Move to the previous or next point
- Esc: Close the tooltip

## Accessibility

- The chart is focusable and readable with the arrow keys
- The tooltip is a polite live region, so screen readers announce the values of the current point

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
