# Billing Schedule

Build a billing phase – start date, duration, products with repeats and timing, discount, minimum and live totals

- Slug: `billing-schedule`
- Section: Inputs
- Public reference: https://www.affectui.com/components/billing-schedule
- License of the reference: Pro public docs; source not used

## When to use

- Quoting and contract tools where a phase of billing is put together – set-up fees, licences, support
- Admin screens for subscriptions with one-off and recurring charges, discounts and minimum commitments

## When not to use

- A simple plan picker – use the Pricing Plans block
- Usage-based pricing with tiers per unit – this works with fixed prices per line

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Create a billing schedule"` | Heading on the tray |
| `phase` | `string` | `"Build-out phase"` | Starting phase name – editable in the summary |
| `currency` | `string` | `"$"` | Currency symbol for prices and totals |
| `catalog` | `CatalogItem[]` | – | Products under Add product – { name, repeat, price } |
| `defaultLines` | `ScheduleLine[]` | – | Lines to start with – products, a discount or a minimum |
| `defaultStart` | `string` | `"2026-01-01"` | Start date as yyyy-mm-dd |
| `onChange` | `(schedule) => void` | – | Called with { phase, start, duration, lines } after every change |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the phase name, the fields, every line and the buttons
- Enter: Confirms a price, opens a menu or the calendar, picks the focused option or day
- ↑ / ↓: In a menu: the option before or after – Home and End jump to the ends
- ← / → / ↑ / ↓: In the calendar: a day back or on, a week up or down – Home and End the week's ends
- Page Up / Page Down: In the calendar: a month back or on – with Shift a year
- Esc: Closes the open menu or calendar and returns to its button

## Accessibility

- The lines are a table with column headers; every input and menu button has a label naming its line and its current value
- Duration, Repeats, Billed and Add product are buttons that open listboxes; the start date opens a calendar grid with every day named in full – the same in every browser and language; totals are announced politely

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
