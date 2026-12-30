# Breakdown Chart

Stacked bar chart with measure, slice and segment pickers, a hover breakdown and a linked table

- Slug: `breakdown-chart`
- Section: Data display
- Public reference: https://www.affectui.com/components/breakdown-chart
- License of the reference: Pro public docs; source not used

## When to use

- Showing how a set of records splits up – tasks by status and priority, tickets by team, orders by region
- Reports where people want to switch the view themselves without leaving the page

## When not to use

- Values over time – use the KPI Chart
- More than about twelve bars or eight segments – the bars and the legend get hard to read

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `records` | `BreakdownRecord[]` | – | Flat records – one per task, ticket or order – with a field per dimension |
| `dimensions` | `Dimension[]` | – | key, label, values in order, optional colors and icons per value |
| `measures` | `Measure[]` | – | key, label, unit and the field to sum – without a field records are counted |
| `title` | `string` | `"Workload"` | Heading in the gray tray |
| `defaultMeasure` | `string` | – | Measure shown first |
| `defaultSlice` | `string` | – | Dimension along the bars |
| `defaultSegment` | `string` | – | Dimension that stacks the bars, or "none" |
| `className` | `string` | – | Extra class on the tray |

## Keyboard

- Tab: Move through the pickers, the bars and the legend
- ↑ / ↓: Move through an open picker
- Escape: Close a picker

## Accessibility

- Each bar is a button that reads its slice and total; focusing it shows the breakdown
- The table repeats every number, so nothing depends on color or hover
- Legend entries are toggle buttons with a pressed state

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
