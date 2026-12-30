# Icon Button

A square button that is only an icon – ghost, outlined or solid, two sizes, a pressed state for toggles and its label as the tooltip

- Slug: `icon-button`
- Section: Buttons
- Public reference: https://www.affectui.com/components/icon-button
- License of the reference: Free public docs

## When to use

- Toolbar tools whose icon says it all: search, filter, sort, more
- Actions under a message or on a row: copy, like, regenerate – as quiet ghost buttons
- A tool that stays on, like pinned only or a side panel – pressed makes it a toggle

## When not to use

- When the icon alone isn't clear, or for the main action of a page – use the Button with a label
- Choosing one of a few views (grid or list) – use the Segmented Control
- On or off settings that are saved – use the Switch

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ReactNode \ | HugeIcon` |  |
| `label` | `string` | – | Required. What it does – the accessible name (aria-label) and the tooltip |
| `variant` | `"ghost" \ | "secondary" \ | "primary"` |
| `size` | `"sm" \ | "md"` | `"md"` |
| `pressed` | `boolean` | – | Makes it a toggle: sets aria-pressed and keeps the gray layer while true. Leave it out for a plain button |
| `title` | `string` | `label` | The tooltip; pass "" to leave it out, e.g. when a custom tooltip wraps the button |
| `...button props` | `ComponentProps<"button">` | – | onClick, disabled, type, aria-expanded, ref and the rest go to the real <button> |

## Keyboard

- Enter / Space: Clicks it – or flips it when it's a toggle
- Tab: Moves to the next control

## Accessibility

- A real <button>; the label is its aria-label, so screen readers never hear just "button"
- With pressed it's announced as a toggle button, pressed or not pressed
- The icon is hidden from screen readers
- The ring shows only under keyboard focus (:focus-visible), never after a click

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
