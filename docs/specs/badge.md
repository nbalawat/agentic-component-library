# Badge

A small status label that carries the color – six soft tones, a leading dot or icon, a live dot that pulses while something runs and a round count up to 99+

- Slug: `badge`
- Section: Data display
- Public reference: https://www.affectui.com/components/badge
- License of the reference: Free public docs

## When to use

- The state of a run, task or agent on a row or card: Running, Needs you, Done, Failed
- A count next to a title or in the sidebar: unread, waiting, errors – count with 99+ above max
- A short kind or stage that isn't a status: Beta, Pro, Draft – neutral or purple
- Something running right now – live gives the dot a soft pulse

## When not to use

- Anything you click or remove – use the Button, or the Tag Input for chips with an ×
- Summary text and counts in a header – keep those gray text; color belongs to the badge on the row
- A longer message about a state – use the Toaster or a notice
- A person or an agent – use the Avatar

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | The text – one or two words. Long text ends in … at the badge's max-width (100% of its container) |
| `tone` | `"neutral" \ | "info" \ | "success" \ |
| `size` | `"sm" \ | "md"` | `"sm"` |
| `dot` | `boolean` | – | A small dot in the tone's color before the text |
| `live` | `boolean` | – | The dot pulses softly – for running, live and recording. Implies dot |
| `icon` | `ReactNode \ | HugeIcon` |  |
| `count` | `number` | – | Makes it a round count: the number instead of children, formatted for the reader's locale, never below 0. A badge with no text, count, dot or icon (e.g. count={NaN}) renders nothing |
| `max` | `number` | `99` | Above it a count reads max+, e.g. 99+ |
| `...span props` | `ComponentProps<"span">` | – | className, title, aria-label, dir, ref and the rest go to the <span> |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- A plain <span> – read as text where it stands, so the row reads "Weekly usage report, Done"
- Color is never the only signal: the word carries the state, the dot and icon are hidden from screen readers
- A bare count says only a number – give it an aria-label like "128 waiting" when the text around it doesn't say what it counts
- Each tone's text is the darker shade of its color (the --aui-success, --aui-danger … tokens), readable on its tint in light and dark

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
