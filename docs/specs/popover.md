# Popover

A small floating card attached to its trigger – a title and quiet line, any content, flips to stay on screen, closes on a press outside or Escape and hands the focus back

- Slug: `popover`
- Section: Navigation
- Public reference: https://www.affectui.com/components/popover
- License of the reference: Free public docs

## When to use

- A short form next to the button that asks for it: a schedule, an invite, a request, a rename
- A few settings or an explanation that should stay close to what it is about
- The base for your own floating panels – it handles where it goes, the top layer, outside presses, Escape and the focus

## When not to use

- A list of actions or choices – use the Dropdown Menu, which adds the menu roles and keys
- Picking a value for a form field – use the Select
- Something that needs the whole attention or a decision first – use a dialog
- A short status after an action – use the Toaster

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | – | Shows it – the Popover is always controlled |
| `onClose` | `() => void` | – | Called on a press outside, Escape, or when the focus leaves trigger and popover – set open to false here |
| `side` | `"bottom" \ | "top" \ | "right" \ |
| `align` | `"start" \ | "center" \ | "end"` |
| `offset` | `number` | `6` | Gap to the trigger in px |
| `anchor` | `RefObject<HTMLElement>` | – | What it attaches to; by default its parent element. The trigger (focused again on close) is the anchor itself or its first control |
| `title` | `ReactNode` | – | A heading at the top – also the popover's accessible name |
| `description` | `ReactNode` | – | A quiet line under the title, read out with it |
| `width` | `number \ | string` |  |
| `focusOnOpen` | `boolean` | `true` | Moves the focus to the first control inside when it opens, or onto the card when there is none |
| `unstyled` | `boolean` | `false` | Only the placing, flipping and closing – no card, padding or type of its own, so your className draws it (e.g. a menu or a card you already have) |
| `role` | `string` | `"dialog"` | A non-modal dialog by default |
| `...div props` | `ComponentProps<"div">` | – | className, style, aria-label, id, ref … go to the card |

## Keyboard

- Tab: Moves through the controls inside; tabbing out of trigger and popover closes it
- Esc: Closes it – the focus goes back to the trigger. A menu opened inside closes first

## Accessibility

- A non-modal role="dialog", named by the title (aria-labelledby) and described by the description; without a title, pass aria-label
- Give the trigger aria-haspopup="dialog" and aria-expanded – the usage shows how
- On open the focus moves to the first control inside; however it closes, if the focus was inside, the trigger gets it back
- Open from the first render (a restored view) it leaves the focus where it is

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
