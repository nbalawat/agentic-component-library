# Segmented Control

Switch between two to six options – a raised pill or underline that glides, stretches a little and can be dragged across, with icons, counts and badges

- Slug: `segmented-control`
- Section: Navigation
- Public reference: https://www.affectui.com/components/segmented-control
- License of the reference: Free public docs

## When to use

- Switching between two to six views of the same content – sections of a dashboard, list / board / calendar, monthly / yearly
- A choice that applies right away and where every option should stay visible

## When not to use

- More than six options or long labels – use a select or a menu
- Choices that are confirmed with a Save button inside a form – radio buttons read clearer there
- Turning one thing on or off – that's a switch

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `SegmentOption[]` | – | { value, label?, icon?, count?, badge?, disabled?, ariaLabel?, controls? } – two to six work best; give icon-only options an ariaLabel |
| `value` | `string` | – | Controlled value |
| `defaultValue` | `string` | `first enabled option` | Starting value when uncontrolled |
| `onChange` | `(value: string) => void` | – | Called with the new value – on click, while dragging the pill and on arrow keys |
| `size` | `"sm" \ | "md" \ | "lg"` |
| `variant` | `"tray" \ | "underline"` | `"tray"` |
| `fullWidth` | `boolean` | `false` | Fills its container with equal segments, each as wide as the widest one needs |
| `kind` | `"radio" \ | "tabs"` | `"radio"` |
| `disabled` | `boolean` | `false` | Disables the whole control |
| `aria-label` | `string` | – | Names the group – or use aria-labelledby |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Focuses the active option (one tab stop for the whole control)
- ← / →: Moves to and selects the previous or next option, wrapping around; ↑ ↓ too as a radiogroup
- Home / End: Selects the first or last option
- ↵: Selects the focused option (Space works too)

## Accessibility

- A radiogroup with radios (aria-checked), or a tablist with tabs (aria-selected, aria-controls) with kind="tabs"
- Roving tabindex: only the active option is in the tab order; disabled options are skipped by the arrow keys
- The semibold copy of each label is aria-hidden, so names are read once; counts and badges are part of the name
- Visible focus ring on the focused option

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
