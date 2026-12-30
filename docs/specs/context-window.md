# Context Window

What fills the model's context, as a field of cells – hover a part to light it up, remove files, and compact the conversation while its cells shimmer and clear

- Slug: `context-window`
- Section: Agents
- Public reference: https://www.affectui.com/components/context-window
- License of the reference: Pro public docs; source not used

## When to use

- Chat and agent products where people should see what the model currently has in mind – and why answers get slow, expensive or forgetful
- Next to a composer or in a session panel, to clean up before the window is full: drop files, compact the conversation
- Debug and admin views that explain a request: how much went to the system prompt, tools, files and history

## When not to use

- Billing and plan usage over a month – use Usage Meter
- A plain "72% used" – a single progress bar says that with less
- More than about six parts – group the small ones, the cells need colors people can tell apart

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `parts` | `ContextPart[]` | – | { id, label, tokens?, items?, locked?, compact?, color? } – they fill the field in this order |
| `limit` | `number` | – | Size of the context window in tokens |
| `title` | `string` | `"Context window"` | Heading of the card |
| `model` | `string` | – | Small tag in the head, e.g. the model name |
| `modelIcon` | `ReactNode` | – | Logo in front of the model name, shown at 12px |
| `onRemoveItem` | `(partId: string, itemId: string) => void` | – | Called when an item is removed. With it the card shows exactly what you pass; without it the removal lives inside the card |
| `onCompact` | `(partId: string) => void \ | Promise<void>` |  |
| `action` | `{ label: string; onClick: () => void }` | – | A button on the tray, e.g. New chat |
| `warnAt` | `number` | `0.8` | Share of the limit from which the percentage turns amber and the tray says how much is left; from 0.95 the window counts as full |
| `cells` | `number` | `216` | Number of cells in the field |
| `columns` | `number` | `36` | Cells per row |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Through the parts that can be opened, the Compact button, the items' remove buttons and the action
- Enter / Space: Opens or closes a part with items, presses Compact or removes an item

## Accessibility

- A group named by its title; the rolling number is aria-hidden and screen readers get the final "used of limit" in one sentence
- The field of cells is decorative – every number it shows is in the list below
- Parts with items are buttons with aria-expanded; closed lists are inert, remove buttons are named after their item
- The line on the tray is announced politely: compacting, how much was saved, and how much is left once the window fills up

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
