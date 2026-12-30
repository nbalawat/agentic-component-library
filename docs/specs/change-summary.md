# Change Summary

What moved since last time – one metric per row with a colored trend

- Slug: `change-summary`
- Section: Data display
- Public reference: https://www.affectui.com/components/change-summary
- License of the reference: Free public docs

## When to use

- A short recap at the top of a dashboard or a weekly report
- Explaining in words what changed, next to the charts that show it

## When not to use

- Exact values people compare over time – use the KPI Chart or a table
- More than about six metrics – the recap stops being a quick read

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `changes` | `MetricChange[]` | – | label, change text, tone (good, bad, neutral) and the arrow direction |
| `title` | `string` | `"What's changed"` | Heading in the gray tray |
| `period` | `string` | – | Small text on the right of the heading |
| `icon` | `ReactNode` | – | Replaces the icon in front of the heading |
| `className` | `string` | – | Extra class on the tray |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- A description list, so each change is read together with its metric
- The trend arrow is decorative – the text says what happened

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
