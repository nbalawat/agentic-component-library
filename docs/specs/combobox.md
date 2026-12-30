# Combobox

Pick one or many from a searchable, grouped list – chips with avatars, highlighted matches, create-on-the-fly and full keyboard support

- Slug: `combobox`
- Section: Inputs
- Public reference: https://www.affectui.com/components/combobox
- License of the reference: Pro public docs; source not used

## When to use

- Assigning people, labels, tags or projects – anything picked from a list that's too long to scan
- Filters where several values can apply at once, like owners or statuses
- Tag fields that should also accept new values (creatable)

## When not to use

- Up to five fixed choices – checkboxes or a segmented control show them all at once
- Free text with no list behind it – use a plain input
- Running actions rather than picking values – use the command menu

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `{ value, label, hint?, avatar?, color?, icon?, group?, keywords? }[]` | – | The list. avatar is an image URL or true for initials; options with the same group are listed under one title |
| `multiple` | `boolean` | `true` | Pick many (chips) or one – one closes the list after picking |
| `value` | `string[]` | – | Controlled values (also for single choice, with at most one entry) |
| `defaultValue` | `string[]` | `[]` | Starting values when uncontrolled |
| `onChange` | `(value: string[], options: ComboboxOption[]) => void` | – | Called on every pick, removal or creation |
| `placeholder` | `string` | `"Search…"` | Shown while nothing is picked |
| `creatable` | `boolean` | `false` | Offer a create row when no option matches the typed text exactly |
| `onCreate` | `(text: string) => ComboboxOption \ | void` |  |
| `createLabel` | `(text: string) => string` | `Create “…”` | Text of the create row, e.g. Invite “…” |
| `maxVisibleTags` | `number` | – | Show at most this many chips, the rest as a "+3" chip |
| `label` | `string` | – | Visible label above the field (also names the list) |
| `defaultOpen` | `boolean` | `false` | Open the list right away |
| `emptyText` | `string` | `"No results"` | Shown when nothing matches |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↑ / ↓: Open the list, then move between rows
- ↵: Pick or unpick the active row (or create)
- ⌫: In the empty field: highlight the last chip, press again to remove it
- Esc: Close the list; when closed, clear the typed text
- Tab: Close the list and move on

## Accessibility

- Follows the ARIA combobox pattern: the input has role combobox with aria-expanded, aria-controls and aria-activedescendant; the list is a listbox with grouped options
- Picked rows carry aria-selected, the listbox is aria-multiselectable in multiple mode
- Picks and removals are announced in a polite live region, together with the count
- Focus stays in the input while clicking rows and chip × buttons; the field shows a soft focus ring

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
