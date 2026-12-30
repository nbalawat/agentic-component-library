# Context Menu

The menu a right-click opens, right at the pointer – a long press on touch, Shift F10 from the keyboard, with icons, shortcuts, checks, red items and submenus

- Slug: `context-menu`
- Section: Navigation
- Public reference: https://www.affectui.com/components/context-menu
- License of the reference: Free public docs

## When to use

- Actions on the thing under the pointer – a file, a row, a message, a node on a canvas – where people expect a right-click
- One menu for a whole list: build the items from the element that was right-clicked (a file's actions, or New file on the empty space)
- As a shortcut next to a visible way in: the same actions should also sit behind a ⋯ button or a toolbar

## When not to use

- The only way to reach an action – most people never right-click, and touch needs a long press; put a ⋯ button with the Dropdown Menu next to it
- A menu that opens from a button – use the Dropdown Menu
- Searching across many commands – use the Command Menu
- A preview of what a link points to – use the Hover Card

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactElement` | – | The area it opens on – exactly one element that takes a ref (a row, a card, a list). Its own handlers run first; one that calls preventDefault keeps the menu shut. The menu is a <div> right after it – wrap a <li> or <tr> in its list or table rather than the row itself |
| `items` | `ContextMenuItem[] \ | (target: HTMLElement) => ContextMenuItem[]` |  |
| `item` | `ContextMenuItem` | – | { label, description?, icon?, logo?, checked?, type?, danger?, shortcut?, divider?, disabled?, keepOpen?, submenu?, onSelect? } – the same items as the Dropdown Menu |
| `item.icon` | `ReactNode \ | HugeIcon` |  |
| `item.checked / item.type` | `boolean / "radio" \ | "checkbox"` |  |
| `item.danger` | `boolean` | – | Red label and icon, a red-tinted highlight – for Delete and the like |
| `item.shortcut` | `string` | – | Shown on the right, e.g. "⌘C" – only shown, wire the keys up yourself |
| `item.divider / item.disabled / item.keepOpen` | `boolean` | – | A hairline above the item · faint and skipped by the arrow keys · the menu stays open after the pick |
| `item.submenu` | `ContextMenuItem[]` | – | Opens beside the item on hover, →, Enter or Space; ← or Esc steps back |
| `title` | `string` | – | A small gray heading above the items – also the menu's accessible name |
| `aria-label` | `string` | `"Actions"` | Names the menu when there is no title |
| `onOpenChange` | `(open: boolean, target: HTMLElement \ | null) => void` |  |
| `disabled` | `boolean` | – | Never opens – the browser's own menu shows |
| `width` | `number \ | string` |  |
| `menuClassName` | `string` | – | Classes on the menu panel |

## Keyboard

- Shift / F10: On the focused element inside the area: open the menu at it, the first item focused
- Menu key: The same, with the context menu key some keyboards have
- ↓ / ↑: Next or previous item, wrapping around; disabled ones are skipped
- Home / End: First or last item
- A–Z: Jump to the next item that starts with what you type
- Enter / Space: Pick the item, or open its submenu
- → / ←: Into a submenu, and back out of it
- Esc: Close the submenu, or the menu – the focus goes back to where it was
- Tab: Close the menu and move on from where the focus was

## Accessibility

- The list is role="menu" named by the title or aria-label; items are menuitem, menuitemradio or menuitemcheckbox with aria-checked; an item with a submenu has aria-haspopup and aria-expanded
- Shift F10 and the menu key open it from the keyboard, so every action is reachable without a mouse – make the rows of your area focusable (buttons, or tabIndex)
- Real focus moves through the items (roving focus); opened with the pointer the focus waits on the menu itself, so no item looks picked until you hover or press a key
- However it closes, the focus goes back to the element that had it – unless the pick moved it on purpose (e.g. into a rename field)
- Text fields inside the area keep the browser's own menu – paste, spelling and autofill stay where people expect them
- A right-click is a hidden gesture: offer the same actions somewhere visible too (a ⋯ button with the Dropdown Menu)
- The ring shows only under keyboard focus (:focus-visible), inside the row

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
