# Tips Panel

Grid of short tips with one action each – taken tips turn into a done state

- Slug: `tips-panel`
- Section: Cards
- Public reference: https://www.affectui.com/components/tips-panel
- License of the reference: Free public docs

## When to use

- Pointing new users to features they haven't tried yet
- A “What's new” or getting-started panel in a dashboard or a dialog

## When not to use

- Steps that build on each other – use the Setup Guide
- A single announcement – a banner or toast is lighter

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tips` | `Tip[]` | – | id, title, description, action, doneLabel, primary and onAction |
| `title` | `string` | `"Tips"` | Heading in the gray tray |
| `onClose` | `() => void` | – | Shows a Close button in the footer |
| `closeLabel` | `string` | `"Close"` | Text of the Close button |
| `className` | `string` | – | Extra class on the tray |

## Keyboard

- Tab: Move between the tip actions and Close
- Enter / Space: Take the focused action

## Accessibility

- Each tip is a list item with a real button; the done state is announced as a status
- The counter in the heading is a polite live region

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
