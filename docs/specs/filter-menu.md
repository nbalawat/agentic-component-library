# Filter Menu

Grouped filters with removable chips, collapsible checkbox groups, Clear all and full keyboard control

- Slug: `filter-menu`
- Section: Inputs
- Public reference: https://www.affectui.com/components/filter-menu
- License of the reference: Free public docs

## When to use

- Filtering a list, table or board by a few groups of options – stage, owner, region and the like
- Side panels or popovers where people pick several filters and want to see them all at a glance

## When not to use

- A single choice from a short list – use a select or segmented control
- Free-text search or numeric ranges with a slider – this menu works with predefined options

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | `FilterGroup[]` | – | Required. Each { id, label, options: { id, label, color? }[], chipPrefix? } – color puts a dot in front of the option |
| `value` | `Record<string, string[]>` | – | Picked option ids per group – makes it controlled |
| `defaultValue` | `Record<string, string[]>` | `{}` | Starting filters when uncontrolled |
| `onChange` | `(value) => void` | – | Called with the new filters after every change |
| `defaultOpen` | `string[]` | `the first group` | Groups that start open |
| `title` | `string` | `"Filters"` | Heading on top |
| `hints` | `boolean` | `true` | Shows the keyboard hints on the tray |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↑ / ↓: Moves through group headers and the options of open groups
- Enter / Space: Picks or unpicks an option, or opens and closes a group
- → / ←: Opens a group, or closes it and jumps back to its header
- Home / End: Jumps to the first or last row

## Accessibility

- Group headers are buttons with aria-expanded; options are role=checkbox with aria-checked
- One roving tab stop for the list, so Tab moves past it in one step
- Each chip has a remove button labelled with the filter; changes to the chips are announced politely

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
