# Time Picker

A time of day you type or pick – a list every few minutes with a gliding highlight, 12 or 24 hours by locale, min and max, and typing that understands 930, 9:30 pm or 21.30

- Slug: `time-picker`
- Section: Inputs
- Public reference: https://www.affectui.com/components/time-picker
- License of the reference: Free public docs

## When to use

- A time of day in a form: when an agent runs, when the daily digest is sent, quiet hours, a reminder
- Next to a Date Picker for a date and a time, or on its own in a settings row – same height, edge, label, hint and error as the Text Field

## When not to use

- A day – use the Date Picker; a period of days – use the Date Range Picker
- A duration ("for 45 minutes") or a rhythm ("every 2 hours") – a number field or a Select reads better
- Three or four fixed slots people choose between – use the Segmented Control or a Select

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \ | null` |  |
| `defaultValue` | `string \ | null` | `null` |
| `onChange` | `(value: string \ | null) => void` |  |
| `step` | `number` | `15` | Minutes between the times in the list, counted from min – typing can still set any minute |
| `min` | `string` | – | The earliest time, "HH:mm" – the list starts here, earlier typed times are put back |
| `max` | `string` | – | The latest time, "HH:mm" – ignored when it lies before min |
| `hourCycle` | `12 \ | 24` |  |
| `locale` | `string` | – | BCP 47 locale for how times are written – the browser's by default; its own AM / PM words can be typed too |
| `placeholder` | `string` | – | Shown in gray while nothing is chosen – by default 9:00 in the right format, as an example |
| `label` | `ReactNode` | – | Shown above the field and used as the list's name |
| `hint` | `ReactNode` | – | A quiet line under the field – the error takes its place while there is one |
| `error` | `ReactNode` | – | Marks the field invalid (red edge and a faint red fill, aria-invalid) and shows the message where the hint was |
| `optional` | `boolean` | `false` | Adds "Optional" next to the label |
| `size` | `"sm" \ | "md" \ | "lg"` |
| `disabled` | `boolean` | `false` | Dims the field and ignores input |
| `name` | `string` | – | Sends "HH:mm" with a form, through a hidden input |
| `required` | `boolean` | – | Sets aria-required – check it on submit like any other field |
| `aria-label` | `string` | – | Accessible name when there is no visible label |
| `className` | `string` | – | Extra class on the wrapper, e.g. a fixed width in a settings row |
| `ref` | `Ref<HTMLInputElement>` | – | The text input – focus it after a validation error |

## Keyboard

- ↓ / ↑: Open the list at the chosen time (or the next one from now); inside it, move between times
- PageDown / PageUp: In the open list: an hour later or earlier
- 0–9 / A–Z: Type a time – "9", "930", "9:30 pm", "21.30"; the list jumps to it as you type
- Enter: Pick the highlighted time, or keep what was typed
- Esc: Close the list; pressed again, undo what was typed
- Tab: Keep what was typed and move on

## Accessibility

- The editable combobox pattern: a text input with role="combobox" and aria-autocomplete="list" that controls a listbox; the focus stays in the input while aria-activedescendant follows the highlight
- Typed text that isn't a time, or lies outside min / max, is put back to the last good time when the field is left – nothing half-typed is ever sent
- The label names both the field and the list; hint and error are linked with aria-describedby, an error sets aria-invalid
- No focus ring on the text field – its edge firms up instead; the list button is reached by pointer only, the keys open the list from the input

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
