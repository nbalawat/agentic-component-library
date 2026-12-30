# Toggle Group

A row of toggle buttons – several on at once or one that can be cleared, labels or icons, a tray or separate chips, one tab stop with arrow keys

- Slug: `toggle-group`
- Section: Buttons
- Public reference: https://www.affectui.com/components/toggle-group
- License of the reference: Free public docs

## When to use

- Filters where several can be on at once: Running, Needs you, Failed – type="multiple"
- A formatting or view toolbar: bold, italic, code; visible columns; layers on a map
- One optional choice that can also be none, like Group by Agent, Model or Day – type="single", pressing it again clears it

## When not to use

- Exactly one of a few views must always be picked (List / Board) – use the Segmented Control
- A single on or off setting – use the Switch, or an Icon Button with pressed for one tool
- Many options or long labels – use the Filter Menu or the Select
- Choices saved later with a form – use Checkboxes

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ToggleGroupItem[]` | – | { value, label?, icon?, ariaLabel?, disabled? } – give icon-only items an ariaLabel, it's also their tooltip |
| `type` | `"multiple" \ | "single"` | `"multiple"` |
| `value` | `string[] \ | string \ | null` |
| `defaultValue` | `string[] \ | string \ | null` |
| `onChange` | `(value: string[]) => void \ | (value: string \ | null) => void` |
| `variant` | `"tray" \ | "buttons"` | `"tray"` |
| `size` | `"sm" \ | "md" \ | "lg"` |
| `disabled` | `boolean` | `false` | Disables every item |
| `aria-label` | `string` | – | Names the group – or use aria-labelledby |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Focuses the group once – the item last used, or the first one that's on
- ← / →: Moves between the items, wrapping around (↑ ↓ too); turned around in right-to-left pages
- Home / End: Moves to the first or last item
- Space / Enter: Turns the focused item on or off

## Accessibility

- A role="group" of real buttons with aria-pressed – screen readers say pressed or not pressed for each
- Arrow keys only move the focus; nothing changes until Space or Enter, so moving through a filter row is safe
- One tab stop for the whole group (roving tabindex); disabled items are skipped
- Icon-only items need ariaLabel – it names them and shows as the tooltip
- The ring shows only under keyboard focus (:focus-visible), never after a click

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
