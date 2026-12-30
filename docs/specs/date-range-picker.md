# Date Range Picker

Presets and two calendars with a hover preview, comparison with the previous period or year, full keyboard control

- Slug: `date-range-picker`
- Section: Inputs
- Public reference: https://www.affectui.com/components/date-range-picker
- License of the reference: Pro public docs; source not used

## When to use

- Analytics, reports and dashboards where people switch between periods and compare them
- Filters for bookings, invoices or logs that need a start and an end date

## When not to use

- A single date, like a birthday – a plain date field is quicker
- Ranges that span many years – type the dates instead

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `{ start: Date; end: Date }` | – | Controlled range |
| `defaultValue` | `{ start: Date; end: Date }` | `last 30 days` | Starting range when uncontrolled |
| `onChange` | `(range, compare, mode) => void` | – | Called on Apply with the range, the comparison range (or null) and the compare mode |
| `presets` | `{ id, label, range: (today) => DateRange }[]` | `Today … Year to date` | The list on the left (chips on phones) |
| `compare` | `boolean` | `true` | Show "Compare: Off / Previous period / Previous year" |
| `defaultCompare` | `"off" \ | "previous" \ | "year"` |
| `weekStartsOn` | `0 \ | 1` | `1` |
| `min / max` | `Date` | `max: today` | Days outside can't be picked |
| `defaultOpen` | `boolean` | `false` | Open the panel right away |
| `today` | `Date` | `now` | Reference day for the presets – handy for tests and screenshots |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ← / → / ↑ / ↓: Move day by day and week by week
- PageUp / PageDown: Previous / next month
- Home / End: Start / end of the week
- ↵: Pick the start, then the end
- Esc: Close without applying

## Accessibility

- The trigger opens a dialog; each month is a grid and every day button has its full date as name
- Today is marked with aria-current, picked days with aria-selected; the month name is announced when it changes
- Focus moves with the arrow keys and returns to the trigger when the panel closes

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
