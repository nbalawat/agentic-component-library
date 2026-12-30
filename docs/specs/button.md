# Button

Primary, secondary, ghost and destructive buttons with icons, sizes and a shimmering loading state

- Slug: `button`
- Section: Buttons
- Public reference: https://www.affectui.com/components/button
- License of the reference: Free public docs

## When to use

- Any action a user triggers: submit a form, send a message, open a dialog
- Async actions that take a moment – the loading state keeps the label readable while it works

## When not to use

- Navigation to another page – use a link so it can be opened in a new tab
- Switching between views – a segmented control or tabs show the current state

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `"primary" \ | "secondary" \ | "ghost" \ |
| `size` | `"sm" \ | "md" \ | "lg"` |
| `loading` | `boolean` | `false` | Swaps the left icon for a spinner, shimmers the label, sets aria-busy and ignores clicks |
| `icon` | `ReactNode` | – | Icon before the label; without children the button becomes square |
| `iconRight` | `ReactNode` | – | Icon after the label |
| `...props` | `button attributes` | – | Everything a native button takes, including ref, type and disabled |

## Keyboard

- Enter / Space: Activate the button

## Accessibility

- A native button element, so focus, keyboard and form submission work as expected
- While loading it stays focusable and announces aria-busy instead of becoming disabled
- Icon-only buttons need an aria-label – the icon itself is hidden from screen readers

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
