# Dialog

A modal window on a dimmed backdrop – content that scrolls under a fixed header and footer, focus kept inside, a sheet on phones, and an AlertDialog to confirm with a red button

- Slug: `dialog`
- Section: Feedback
- Public reference: https://www.affectui.com/components/dialog
- License of the reference: Free public docs

## When to use

- A task that needs the whole attention before going on: create a task, edit an agent, invite people, connect an app
- A confirmation before something that can't be undone – delete an agent, cancel a subscription, revoke a key (use AlertDialog)
- Content that should open over the page and come back to the same place when it closes

## When not to use

- A short form or a few settings next to the button that asks for them – use the Popover, which doesn't block the page
- A list of actions or choices – use the Dropdown Menu
- Searching and running commands – use the Command Menu
- A short status after an action, like "Saved" or "Deleted · Undo" – use the Toaster; an undo is often kinder than a confirm
- Nothing to show yet – use the Empty State

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | – | Shows it – pass it with onOpenChange to control it, or leave both out and use trigger |
| `defaultOpen` | `boolean` | `false` | Open from the start when it isn't controlled |
| `onOpenChange` | `(open: boolean) => void` | – | Called with false on Escape, a backdrop press, the × (and AlertDialog's buttons), with true from the trigger |
| `trigger` | `ReactElement` | – | A button that opens it – it keeps its own onClick, gets aria-haspopup and aria-expanded, and the focus comes back to it on close |
| `title` | `ReactNode` | – | Required. The heading – also the dialog's accessible name (aria-labelledby) |
| `description` | `ReactNode` | – | A quiet line under the title, read out with it (aria-describedby) |
| `children` | `ReactNode` | – | The content – it scrolls when it is taller than the window, a hairline shows at the edge that has more |
| `footer` | `ReactNode` | – | The actions on the gray tray below the card, aligned to the end – they stay in view while the content scrolls and wrap rather than squeeze |
| `size` | `"sm" \ | "md" \ | "lg"` |
| `width` | `number \ | string` |  |
| `closeOnBackdrop` | `boolean` | `true` | A press on the backdrop closes it. Off, the card gives a small nudge instead. AlertDialog never closes this way |
| `closeButton` | `boolean` | `true` | The × in the corner. AlertDialog has none – its Cancel is the way out |
| `closeLabel` | `string` | `"Close"` | The ×'s accessible name and tooltip – for other languages |
| `initialFocus` | `RefObject<HTMLElement>` | – | The control that gets the focus on open. By default: an element with data-autofocus, else the first control in the content, then in the footer |
| `contained` | `boolean` | `false` | Stays inside its nearest positioned parent – an app frame, a preview – instead of covering the window; Tab still goes round inside |
| `...dialog props` | `ComponentProps<"dialog">` | – | className, style, id, aria-* … go to the <dialog> layer |

## Keyboard

- Tab: Moves through the controls inside and goes round – the page behind can't be reached
- Esc: Closes it (AlertDialog: cancels) – a menu or popover opened inside closes first
- Enter: Clicks the focused button – in AlertDialog that is the safe one first

## Accessibility

- A native <dialog> opened with showModal(): the top layer, everything behind it inert, the focus kept inside by the browser
- Named by its title and described by its description; AlertDialog has role="alertdialog"
- On open the focus moves to the first control (or initialFocus); on close it goes back to the trigger, or to whatever had it before
- AlertDialog puts the focus on the safe button, never closes on a backdrop press, and its busy confirm sets aria-busy
- contained keeps aria-modal and loops Tab itself, since the page around it isn't inert

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
